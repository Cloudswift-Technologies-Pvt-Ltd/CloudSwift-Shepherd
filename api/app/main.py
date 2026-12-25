from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse

from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging
from app.routers import health, version

STATIC_DIR = Path(__file__).resolve().parent / "static"


def create_app() -> FastAPI:
    """Create and configure the Shepherd FastAPI application."""
    configure_logging()
    application = FastAPI(title="CloudSwift Shepherd API")
    register_exception_handlers(application)
    application.include_router(health.router)
    application.include_router(version.router)

    @application.get("/ui", include_in_schema=False)
    def ui_shell() -> FileResponse:
        """Serve the minimal static web UI shell."""
        return FileResponse(STATIC_DIR / "index.html")

    return application


app = create_app()
