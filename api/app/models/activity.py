"""What the Windows app sends. Must match docs/activity-contract.md."""

from typing import Literal, Self
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator


class Strict(BaseModel):
    # Unknown fields are refused, so the app can't send more than the contract allows.
    model_config = ConfigDict(extra="forbid")


class ActivitySpan(Strict):
    id: UUID
    started_at: AwareDatetime
    ended_at: AwareDatetime
    state: Literal["active", "idle", "locked"]
    app: str | None = Field(default=None, max_length=260)

    @model_validator(mode="after")
    def check(self) -> Self:
        if self.ended_at <= self.started_at:
            raise ValueError("ended_at must be after started_at")
        if self.app is not None:
            if self.state != "active":
                raise ValueError("app is only sent when active")
            if "/" in self.app or "\\" in self.app:
                raise ValueError("app must be a file name, not a path")
        return self


class ShiftEvent(Strict):
    id: UUID
    at: AwareDatetime
    type: Literal["shift_start", "shift_end", "break_start", "break_end"]
    reason: Literal["lunch", "personal", "internet", "system", "meeting", "other"] | None = None

    @model_validator(mode="after")
    def check(self) -> Self:
        if (self.reason is not None) != (self.type == "break_start"):
            raise ValueError("break_start needs a reason, and nothing else can have one")
        return self


class ActivityBatch(Strict):
    spans: list[ActivitySpan] = Field(default=[], max_length=1000)
    events: list[ShiftEvent] = Field(default=[], max_length=1000)
