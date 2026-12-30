from collections.abc import Callable
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import ShepherdError
from app.core.security import ensure_utc, hash_token
from app.models.db import AuthSession, Employee

_bearer = HTTPBearer(auto_error=False)


def get_current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> tuple[Employee, AuthSession]:
    """Validate the Bearer token and return the active (Employee, AuthSession)."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise ShepherdError(401, "invalid_token", "Missing or invalid authorization header")

    session = db.scalar(
        select(AuthSession).where(AuthSession.token_hash == hash_token(credentials.credentials))
    )
    if session is None or session.revoked_at is not None:
        raise ShepherdError(401, "invalid_token", "Invalid or signed-out token")

    now = datetime.now(UTC)
    if ensure_utc(session.expires_at) <= now:
        raise ShepherdError(401, "token_expired", "Session expired; please sign in again")

    employee = db.get(Employee, session.employee_id)
    if employee is None or not employee.is_active:
        raise ShepherdError(401, "invalid_token", "Account is inactive")

    return employee, session


def get_current_employee(
    auth: Annotated[tuple[Employee, AuthSession], Depends(get_current_session)],
) -> Employee:
    """Return the authenticated Employee."""
    return auth[0]


def require_roles(*allowed_roles: str) -> Callable[[Employee], Employee]:
    """Dependency enforcing that the authenticated employee holds an allowed role."""

    def _check_role(employee: Annotated[Employee, Depends(get_current_employee)]) -> Employee:
        if employee.role not in allowed_roles:
            raise ShepherdError(403, "forbidden", "Insufficient permissions for this resource")
        return employee

    return _check_role
