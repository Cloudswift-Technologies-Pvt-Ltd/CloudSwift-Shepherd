from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_employee
from app.core.db import get_db
from app.core.errors import ShepherdError
from app.models.db import Device, Employee

router = APIRouter(prefix="/v1/devices", tags=["devices"])


class HeartbeatRequest(BaseModel):
    device_id: UUID
    hostname: str = Field(min_length=1, max_length=255)
    app_version: str = Field(min_length=1, max_length=64)


class HeartbeatResponse(BaseModel):
    last_seen_at: datetime


class ConsentRequest(BaseModel):
    device_id: UUID
    accepted: bool
    policy_version: str = Field(min_length=1, max_length=32)
    hostname: str | None = Field(default=None, max_length=255)


class ConsentResponse(BaseModel):
    consented_at: datetime


def _get_or_create_device(
    db: Session, device_id: UUID, employee_id: UUID, hostname: str | None
) -> Device:
    device = db.scalar(
        select(Device).where(Device.employee_id == employee_id, Device.device_id == device_id)
    )
    if device is not None:
        if hostname:
            device.hostname = hostname
        return device
    device = Device(employee_id=employee_id, device_id=device_id, hostname=hostname or "unknown")
    db.add(device)
    return device


@router.post("/heartbeat", response_model=HeartbeatResponse)
def heartbeat(
    body: HeartbeatRequest,
    employee: Annotated[Employee, Depends(get_current_employee)],
    db: Annotated[Session, Depends(get_db)],
) -> HeartbeatResponse:
    """Record that an employee's Windows app is online and its app version."""
    now = datetime.now(UTC)
    device = _get_or_create_device(db, body.device_id, employee.id, body.hostname)
    device.app_version = body.app_version
    device.last_seen_at = now
    db.commit()
    return HeartbeatResponse(last_seen_at=now)


@router.post("/consent", response_model=ConsentResponse)
def consent(
    body: ConsentRequest,
    employee: Annotated[Employee, Depends(get_current_employee)],
    db: Annotated[Session, Depends(get_db)],
) -> ConsentResponse:
    """Record the employee's acceptance of the monitoring notice."""
    if not body.accepted:
        raise ShepherdError(422, "consent_required", "Monitoring consent must be accepted")
    now = datetime.now(UTC)
    device = _get_or_create_device(db, body.device_id, employee.id, body.hostname)
    device.consented_at = now
    device.policy_version = body.policy_version
    db.commit()
    return ConsentResponse(consented_at=now)
