from app.config import Settings
from app.models.version import VersionResponse


def get_version_info(settings: Settings) -> VersionResponse:
    """Return API version and active environment."""
    return VersionResponse(version=settings.version, environment=settings.environment)
