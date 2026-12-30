from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class ShepherdError(Exception):
    """Base domain error mapped to a structured JSON HTTP response."""

    def __init__(self, status_code: int, code: str, detail: str) -> None:
        self.status_code = status_code
        self.code = code
        self.detail = detail
        super().__init__(detail)


def register_exception_handlers(app: FastAPI) -> None:
    """Attach shared exception handlers to the FastAPI application."""

    @app.exception_handler(ShepherdError)
    async def handle_shepherd_error(_request: Request, exc: ShepherdError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": {"code": exc.code, "detail": exc.detail}},
        )
