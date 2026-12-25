# Shepherd API

FastAPI service for CloudSwift Shepherd (Python 3.12, managed with `uv`).

## Layout

```text
api/
├── app/
│   ├── config.py        # Settings via SHEPHERD_* env vars (or api/.env)
│   ├── main.py          # create_app(): logging, error handlers, routers, /ui shell
│   ├── core/
│   │   ├── errors.py    # ShepherdError subclasses and JSON exception handlers
│   │   └── logging.py   # Structured JSON logging setup
│   ├── models/          # Pydantic request/response schemas
│   ├── routers/         # HTTP routes, request/response wiring, Depends()
│   ├── services/        # Business logic, independent of FastAPI HTTP objects
│   └── static/          # Minimal static web UI shell served at /ui
└── tests/               # Pytest suite
```

Keep `GET /healthz` unchanged — Azure Container Apps uses it for liveness probes.

## Adding an endpoint (example: `GET /version`)

1. **Schema (`app/models/version.py`):** Define a Pydantic `BaseModel` for the request/response.
2. **Service (`app/services/version.py`):** Write plain Python business logic (no FastAPI `Request`/`Response` objects). Raise `ShepherdError` subclasses from `app.core.errors` for failures.
3. **Router (`app/routers/version.py`):** Create an `APIRouter`, inject `Settings` with `Annotated[Settings, Depends(get_settings)]`, and call the service.
4. **Register (`app/main.py`):** Import the router in `create_app()` and call `application.include_router(version.router)`.
5. **Test (`tests/test_version.py`):** Add a `TestClient(app)` test verifying status code and response shape.

## Web UI shell (`/ui`)

FastAPI serves `app/static/index.html` at `GET /ui` (plain HTML + JS, no build step). Future UI pages (such as health charts in `3.4` and the assistant chat box in `2.9`) plug into its navigation bar.

## Local commands

```powershell
cd api
uv sync
uv run uvicorn app.main:app --reload
```

Run the same checks CI runs before pushing:

```powershell
uv run ruff check .
uv run ruff format --check .
uv run pytest
```
