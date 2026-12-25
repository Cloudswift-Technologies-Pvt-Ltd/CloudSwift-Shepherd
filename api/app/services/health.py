from app.config import Settings


def get_health_status(settings: Settings) -> dict[str, str]:
    """Return service liveness metadata from application settings."""
    return {
        "status": "ok",
        "environment": settings.environment,
        "version": settings.version,
    }
