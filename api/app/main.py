from fastapi import FastAPI

from app.errors import register_exception_handlers
from app.routers import health


def create_app() -> FastAPI:
    """Create and configure the Shepherd FastAPI application."""
    application = FastAPI(title="CloudSwift Shepherd API")
    register_exception_handlers(application)
    application.include_router(health.router)
    return application


app = create_app()
