from typing import Annotated

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.models.version import VersionResponse
from app.services.version import get_version_info

router = APIRouter(tags=["meta"])


@router.get("/version", response_model=VersionResponse)
def version(settings: Annotated[Settings, Depends(get_settings)]) -> VersionResponse:
    """Example endpoint returning the running API version and environment."""
    return get_version_info(settings)
