from pydantic import BaseModel


class VersionResponse(BaseModel):
    """Response schema for the GET /version endpoint."""

    version: str
    environment: str
