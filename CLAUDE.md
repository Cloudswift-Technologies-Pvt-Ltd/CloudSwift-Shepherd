# CloudSwift Shepherd

Laptop-management and endpoint-security platform for CloudSwift. MeshCentral is the device core (agents, live screen, terminal, files, events). The Shepherd API adds the features from the enhancement proposal. Work tracking belongs in CloudPulse, not here.

Read before working: [README.md](README.md), [CONTRIBUTING.md](CONTRIBUTING.md), [docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md).

## Hard rules

- Tell the employee before a normal remote session starts, and show whether IT is only viewing or also controlling the laptop. Emergency access without notice needs an authorised person and a written reason, and is logged for review.
- Log every admin action on a device: who, which device, when it started and ended, and what was done. Never add a way to act on a device without logging it.
- Never record keystrokes, webcam or microphone, and never take routine screenshots.
- The IT assistant answers only from data the asking admin is already allowed to see.
- Self-healing runs only actions on an approved list, and records each one with its before and after state.
- A remote wipe needs approval from two different authorised people.
- Location or network lookups for lost devices happen only where company policy and local law allow, and are logged.
- No secrets in the repo. Settings come from environment variables (prefix `SHEPHERD_`); GitHub holds no Azure credentials.

## Code

- `api/`: FastAPI on Python 3.12 with uv. From `api/`: `uv run ruff check .`, `uv run ruff format .`, `uv run pytest`.
- `meshcentral/`: Docker image for MeshCentral. On first start, the config is written from `config.template.json` onto the data volume, and later starts keep it. Changing the template doesn't touch existing environments.
- `infra/main.bicep`: one environment per resource group. Check with `az bicep build -f infra/main.bicep`.
- Required CI job names (`API (lint + test)`, `Docker build (api)`, `Docker build (meshcentral)`, `Bicep build`) are used by branch protection. Renaming one means updating `scripts/setup-github.ps1` and the repo settings.

## Deploy model

- One environment, from `main`. The `Publish images` workflow pushes images to ghcr.io (public). The maintainer runs `scripts/deploy.ps1` to roll them out. GitHub never signs in to Azure.
- No role assignments anywhere: the deployer has only Contributor. Don't add `roleAssignments`, managed-identity registry pulls or anything else that needs Owner.
- Images are tagged with the git tree hash of their folder (`git rev-parse HEAD:api`), so unchanged services are not restarted.
- MeshCentral runs exactly one replica and keeps state on Azure Files. Don't scale it out.
- `deploy.ps1 -InfraOnly` passes the running images back into Bicep, so an infra change never rolls an app back.
