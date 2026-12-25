from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class ShepherdError(Exception):
    """Base domain error mapped to a structured JSON HTTP response."""

    def __init__(self, status_code: int, code: str, detail: str) -> None:
        self.status_code = status_code
        self.code = code
        self.detail = detail
        super().__init__(detail)


class NotFoundError(ShepherdError):
    """Raised when a requested resource does not exist."""

    def __init__(self, detail: str = "Resource not found") -> None:
        super().__init__(status_code=404, code="not_found", detail=detail)


class ForbiddenError(ShepherdError):
    """Raised when the caller lacks permission for an action."""

    def __init__(self, detail: str = "Permission denied") -> None:
        super().__init__(status_code=403, code="forbidden", detail=detail)


class UpstreamError(ShepherdError):
    """Raised when an upstream service such as MeshCentral fails."""

    def __init__(self, detail: str = "Upstream service error") -> None:
        super().__init__(status_code=502, code="upstream_error", detail=detail)


def register_exception_handlers(app: FastAPI) -> None:
    """Attach shared exception handlers to the FastAPI application."""

    @app.exception_handler(ShepherdError)
    async def handle_shepherd_error(_request: Request, exc: ShepherdError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": {"code": exc.code, "detail": exc.detail}},
        )
