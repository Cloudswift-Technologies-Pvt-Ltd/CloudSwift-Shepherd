# CloudSwift Shepherd

Shepherd is CloudSwift's internal tool for shifts, attendance and work activity. Employees start their shift in a small Windows app, and managers see how the shift went. Employees always know when it is on.

It answers five questions:

1. Did the employee start their shift?
2. How many hours did they work?
3. How much of that time was active, idle or on a break?
4. Which apps did they use?
5. Were there gaps nobody has explained?

**Status:** just started. The API has only a health check. The Windows app and dashboard are not built yet.

## How it works

1. An admin adds an employee and sets their shift.
2. The employee installs the Windows app, reads what is recorded and agrees.
3. They press **Start shift**. The tray icon shows that monitoring is on.
4. The manager sees who is working, idle, on a break, late or offline.
5. Monitoring stops when the shift ends, and the daily report is ready.

## Architecture

```mermaid
flowchart LR
    employee["Employee's laptop<br/>Windows app (C#/.NET)"]
    manager["Admin or manager<br/>(browser)"]

    subgraph azure["Azure"]
        web["Dashboard<br/>(Next.js)"]
        api["Shepherd API<br/>(FastAPI)"]
        db[("PostgreSQL")]
    end

    employee -->|"shift, activity and breaks<br/>HTTPS, only during the shift"| api
    manager -->|HTTPS| web
    web --> api
    api --> db
```

Only the API exists today. More in [docs/architecture.md](docs/architecture.md).

| Folder | What it is |
|---|---|
| [agent/](agent/) | Windows app (not started) |
| [api/](api/) | Shepherd API: FastAPI, Python 3.12, managed with uv |
| [web/](web/) | Dashboard (not started) |
| [infra/](infra/) | Azure resources as Bicep |
| [scripts/](scripts/) | GitHub setup and Azure deploy |
| [docs/](docs/) | [Product spec](docs/product.md), [tasks](docs/roles.md), [activity contract](docs/activity-contract.md), [privacy](docs/privacy.md), [decisions](docs/decisions.md), [Azure](docs/azure.md) |

## What it never does

- Record keystrokes, the webcam or the microphone
- Take screenshots or record the screen
- Read messages, emails, files or page content
- Run hidden, or record anything outside a started shift

## Run it locally

Needs Docker Desktop:

```powershell
docker compose up --build
```

Then open http://localhost:8000/healthz. For API work, install [uv](https://docs.astral.sh/uv/):

```powershell
cd api
uv sync
uv run uvicorn app.main:app --reload
uv run pytest
```

## Branches

| Branch | Use |
|---|---|
| `dev` | Daily work. Open pull requests here |
| `main` | Finished work, ready to deploy |

Read [CONTRIBUTING.md](CONTRIBUTING.md) before your first pull request. For security problems, see [SECURITY.md](SECURITY.md).

## License

Proprietary. © CloudSwift Technologies Pvt Ltd. See [LICENSE](LICENSE).
