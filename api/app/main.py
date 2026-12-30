from fastapi import FastAPI

from app.config import get_settings
from app.core.errors import register_exception_handlers
from app.routers import auth, devices

app = FastAPI(title="CloudSwift Shepherd API")
register_exception_handlers(app)
app.include_router(auth.router)
app.include_router(devices.router)


@app.get("/healthz")
def healthz() -> dict[str, str]:
    """Liveness check used by Azure Container Apps and the deploy pipeline."""
    settings = get_settings()
    return {"status": "ok", "environment": settings.environment, "version": settings.version}
