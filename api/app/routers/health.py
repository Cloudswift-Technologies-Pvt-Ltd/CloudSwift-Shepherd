from typing import Annotated

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.services.health import get_health_status

router = APIRouter(tags=["health"])


@router.get("/healthz")
def healthz(settings: Annotated[Settings, Depends(get_settings)]) -> dict[str, str]:
    """Liveness check used by Azure Container Apps and the deploy pipeline."""
    return get_health_status(settings)
