from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.auth import get_current_employee, get_current_session
from app.core.db import get_db
from app.core.errors import ShepherdError
from app.core.security import (
    ensure_utc,
    generate_token,
    hash_password,
    hash_token,
    validate_new_password,
    verify_password,
    verify_totp,
)
from app.models.db import AuthSession, Device, Employee

router = APIRouter(prefix="/v1/auth", tags=["auth"])

MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 15
EMPLOYEE_TOKEN_HOURS = 12
PRIVILEGED_TOKEN_HOURS = 1


class LoginRequest(BaseModel):
    email: str
    password: str
    totp_code: str | None = None
    device_id: UUID | None = None
    hostname: str | None = Field(default=None, max_length=255)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = Field(default="bearer")
    expires_at: datetime
    must_change_password: bool
    role: str
    consent_required: bool
    policy_version: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=1, max_length=256)


class MeResponse(BaseModel):
    id: UUID
    email: str
    name: str
    role: str
    must_change_password: bool


def _record_failed_login(db: Session, employee: Employee, now: datetime) -> None:
    employee.failed_login_attempts += 1
    if employee.failed_login_attempts >= MAX_FAILED_LOGINS:
        employee.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
        db.commit()
        raise ShepherdError(423, "account_locked", "Too many wrong passwords; login locked")
    db.commit()


@router.post("/login", response_model=LoginResponse)
def login(
    body: LoginRequest,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> LoginResponse:
    """Authenticate an employee, manager, or admin and issue an expiring token."""
    now = datetime.now(UTC)
    employee = db.scalar(select(Employee).where(Employee.email == body.email.strip().lower()))
    if employee is None or not employee.is_active:
        raise ShepherdError(401, "invalid_credentials", "Invalid email or password")

    locked_until = ensure_utc(employee.locked_until)
    if locked_until is not None and locked_until > now:
        raise ShepherdError(423, "account_locked", "Account is temporarily locked")

    if not verify_password(body.password, employee.password_hash):
        _record_failed_login(db, employee, now)
        raise ShepherdError(401, "invalid_credentials", "Invalid email or password")

    if employee.role == "admin":
        if (
            not employee.totp_secret
            or not body.totp_code
            or not verify_totp(employee.totp_secret, body.totp_code)
        ):
            _record_failed_login(db, employee, now)
            raise ShepherdError(401, "invalid_credentials", "Invalid or missing admin code")

    employee.failed_login_attempts = 0
    employee.locked_until = None

    ttl_hours = EMPLOYEE_TOKEN_HOURS if employee.role == "employee" else PRIVILEGED_TOKEN_HOURS
    expires_at = now + timedelta(hours=ttl_hours)
    raw_token = generate_token()
    db.add(
        AuthSession(
            employee_id=employee.id, token_hash=hash_token(raw_token), expires_at=expires_at
        )
    )

    if body.device_id is not None:
        device = db.scalar(
            select(Device).where(
                Device.employee_id == employee.id, Device.device_id == body.device_id
            )
        )
        if device is None:
            device = Device(
                employee_id=employee.id,
                device_id=body.device_id,
                hostname=body.hostname or "unknown",
                last_seen_at=now,
            )
            db.add(device)
        else:
            if body.hostname:
                device.hostname = body.hostname
            device.last_seen_at = now
        consented_device = (
            device
            if device.consented_at is not None and device.policy_version == settings.policy_version
            else None
        )
    else:
        consented_device = db.scalar(
            select(Device).where(
                Device.employee_id == employee.id,
                Device.consented_at.is_not(None),
                Device.policy_version == settings.policy_version,
            )
        )
    db.commit()

    return LoginResponse(
        access_token=raw_token,
        expires_at=expires_at,
        must_change_password=employee.must_change_password,
        role=employee.role,
        consent_required=consented_device is None,
        policy_version=settings.policy_version,
    )


@router.post("/change-password")
def change_password(
    body: ChangePasswordRequest,
    auth: Annotated[tuple[Employee, AuthSession], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> dict[str, bool]:
    """Change password (required on first login) and revoke active sessions."""
    employee, _ = auth
    if not verify_password(body.current_password, employee.password_hash):
        raise ShepherdError(401, "invalid_credentials", "Current password is incorrect")

    policy_error = validate_new_password(body.new_password, body.current_password, employee.email)
    if policy_error is not None:
        raise ShepherdError(422, "weak_password", policy_error)

    now = datetime.now(UTC)
    employee.password_hash = hash_password(body.new_password)
    employee.must_change_password = False
    db.execute(
        update(AuthSession)
        .where(AuthSession.employee_id == employee.id, AuthSession.revoked_at.is_(None))
        .values(revoked_at=now)
    )
    db.commit()
    return {"ok": True}


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    auth: Annotated[tuple[Employee, AuthSession], Depends(get_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> Response:
    """Revoke the current bearer session."""
    _, session = auth
    session.revoked_at = datetime.now(UTC)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/me", response_model=MeResponse)
def me(employee: Annotated[Employee, Depends(get_current_employee)]) -> MeResponse:
    """Return the signed-in user's profile and role."""
    return MeResponse(
        id=employee.id,
        email=employee.email,
        name=employee.name,
        role=employee.role,
        must_change_password=employee.must_change_password,
    )
