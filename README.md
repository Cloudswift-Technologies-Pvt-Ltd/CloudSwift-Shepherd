# CloudSwift Shepherd

Shepherd is CloudSwift's platform for looking after company laptops: see every device and its health, support employees remotely, and keep devices and company data safe.

It grows out of the laptop-monitoring prototype (device list, health checks, live screen, remote commands and files, activity log, website blocking) and adds the features in the enhancement proposal: a chat assistant for IT, predictive monitoring and self-healing, zero-trust device access, safer remote access with full audit logs, and lost-device response.

Work tracking (hours and work delivered) lives in a separate product, CloudPulse.

## How it fits together

```mermaid
flowchart TB
    admin["IT admin<br/>(browser)"]

    subgraph laptops["Company laptops"]
        agent["MeshCentral agent<br/>(Windows service)"]
    end

    subgraph azure["Azure: rg-shepherd-prod (Central India)"]
        subgraph apps["Container Apps"]
            mesh["MeshCentral<br/>dashboard, devices, remote sessions, event log<br/>always 1 replica"]
            api["Shepherd API (FastAPI)<br/>0 to 3 replicas"]
        end
        files[("Azure Files<br/>MeshCentral data and files")]
        logs[("Log Analytics<br/>30 days")]
    end

    subgraph planned["Planned"]
        db[("PostgreSQL")]
        llm["LLM for the IT assistant"]
        entra["Entra ID<br/>sign-in and device access"]
    end

    subgraph delivery["Build and deploy"]
        repo["GitHub main"]
        ghcr["ghcr.io images"]
        deploy["Maintainer runs<br/>deploy.ps1"]
    end

    admin -->|HTTPS| mesh
    agent <-->|encrypted WebSocket| mesh
    mesh --> files
    mesh --> logs
    api --> logs

    api -.->|device data, approved actions| mesh
    api -.-> db
    api -.-> llm
    api -.-> entra

    repo -->|Publish images workflow| ghcr
    ghcr --> deploy
    deploy -->|Bicep| apps
```

Solid lines work today. Dashed lines are planned. The API never talks to laptops directly: everything goes through MeshCentral. More in [docs/architecture.md](docs/architecture.md).

| Folder | What it is |
|---|---|
| [api/](api/) | Shepherd API: FastAPI, Python 3.12, managed with uv |
| [meshcentral/](meshcentral/) | The device-management server and agent, MeshCentral 1.3.3 in a container |
| [infra/](infra/) | Azure resources as Bicep: Container Apps, storage, logs |
| [.github/workflows/](.github/workflows/) | CI on every PR; publishes images from `main` |
| [scripts/](scripts/) | GitHub setup and the Azure deploy script |
| [docs/](docs/) | [Feature list](docs/features.md), [team roles and tasks](docs/roles.md), architecture, Azure and decisions |

## Run it locally

Needs Docker Desktop. For API work you also need [uv](https://docs.astral.sh/uv/).

```powershell
docker compose up --build
```

- API: http://localhost:8000/healthz
- MeshCentral: http://localhost:8080. The first account you create becomes the admin.

API only, with reload on save:

```powershell
cd api
uv sync
uv run uvicorn app.main:app --reload
uv run pytest
```

## Environments

| Environment | Gets new code when |
|---|---|
| Local | you run `docker compose up --build` |
| Azure | a PR is merged to `main` (images are published), then the maintainer runs `scripts/deploy.ps1` |

Details in [docs/azure.md](docs/azure.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). In short: fork the repo, open a PR from your fork, CI must pass, and the maintainer reviews and merges. Only the maintainer has Write access.

Security problems: see [SECURITY.md](SECURITY.md). Don't open a public issue.

## License

Proprietary. © CloudSwift Technologies Pvt Ltd. See [LICENSE](LICENSE). MeshCentral is Apache-2.0 and keeps its own license.
