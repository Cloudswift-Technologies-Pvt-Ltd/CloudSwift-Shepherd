# CloudSwift Shepherd

Shepherd is CloudSwift's platform for looking after company laptops: see every device and its health, support employees remotely, and keep devices and company data safe.

It grows out of the laptop-monitoring prototype (device list, health checks, live screen, remote commands and files, activity log, website blocking) and adds the features in the enhancement proposal: a chat assistant for IT, predictive monitoring and self-healing, zero-trust device access, safer remote access with full audit logs, and lost-device response.

Work tracking (hours and work delivered) lives in a separate product, CloudPulse.

## How it fits together

```
IT dashboard (browser)
        |
        v
  MeshCentral  <---- encrypted link ---->  Agent on each laptop
        ^
        |
  Shepherd API  (new features: assistant, predictions, trust, lost devices)
```

| Folder | What it is |
|---|---|
| [api/](api/) | Shepherd API: FastAPI, Python 3.12, managed with uv |
| [meshcentral/](meshcentral/) | The device-management server and agent, MeshCentral 1.3.3 in a container |
| [infra/](infra/) | Azure resources as Bicep: Container Apps, registry, storage, logs |
| [.github/workflows/](.github/workflows/) | CI on every PR; deploys to Azure |
| [scripts/](scripts/) | One-time GitHub and Azure setup |
| [docs/](docs/) | Architecture, Azure, decisions, and [team roles and tasks](docs/roles.md) |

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

| Environment | Deploys when | Approval |
|---|---|---|
| Local | `docker compose up` | none |
| Staging | a PR is merged to `main` | none |
| Production | a GitHub release (tag `v*`) is published | only the maintainer can publish releases |

Details in [docs/azure.md](docs/azure.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). In short: fork the repo, open a PR from your fork, CI must pass, and the maintainer reviews and merges. Only the maintainer has Write access.

Security problems: see [SECURITY.md](SECURITY.md). Don't open a public issue.

## License

Proprietary. © CloudSwift Technologies Pvt Ltd. See [LICENSE](LICENSE). MeshCentral is Apache-2.0 and keeps its own license.
