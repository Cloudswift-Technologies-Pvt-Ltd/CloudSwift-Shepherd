# Shepherd API

FastAPI service for CloudSwift Shepherd (Python 3.12, managed with `uv`).

## Layout

```text
api/
├── app/
│   ├── config.py        # Settings via SHEPHERD_* env vars (or api/.env)
│   ├── errors.py        # ShepherdError subclasses and FastAPI exception handlers
│   ├── main.py          # App factory (create_app), router and handler registration
│   ├── routers/         # HTTP routes, request/response wiring, Depends()
│   └── services/        # Business logic, independent of FastAPI HTTP objects
└── tests/               # Pytest suite
```

## Adding an endpoint

1. **Service (`app/services/<feature>.py`):** Write the business logic as plain Python functions. Raise `ShepherdError` subclasses from `app.errors` for domain/upstream failures.
2. **Router (`app/routers/<feature>.py`):** Create an `APIRouter`, validate inputs/outputs with Pydantic, inject `Settings` via `Annotated[Settings, Depends(get_settings)]`, and call your service.
3. **Register (`app/main.py`):** Import the router in `create_app()` and call `application.include_router(...)`.
4. **Test (`tests/test_<feature>.py`):** Add `TestClient` or unit tests covering the happy path and error cases.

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
