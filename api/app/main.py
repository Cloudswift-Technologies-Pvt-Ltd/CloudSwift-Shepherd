from fastapi import FastAPI

from app.config import get_settings

app = FastAPI(title="CloudSwift Shepherd API")


@app.get("/healthz")
def healthz() -> dict[str, str]:
    """Liveness check used by Azure Container Apps and the deploy pipeline."""
    settings = get_settings()
    return {"status": "ok", "environment": settings.environment, "version": settings.version}
