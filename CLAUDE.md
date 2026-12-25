# CloudSwift Shepherd

Internal tool for shifts, attendance and work activity at CloudSwift: a Windows app, an API and a dashboard. About 10 employees will use it.

Read before working: [docs/product.md](docs/product.md), [docs/structure.md](docs/structure.md), [docs/roles.md](docs/roles.md), [docs/activity-contract.md](docs/activity-contract.md), [docs/decisions.md](docs/decisions.md).

## Hard rules

- Never record keystrokes, webcam or microphone. No screenshots or screen recording.
- Never collect message, email, file or page content, full web addresses or search queries.
- Never hidden. The tray icon always shows whether monitoring is on.
- Record only between Start shift and shift end, never during a break. The app checks this, and the API checks it again.
- Record nothing until the employee has accepted the current notice.
- Managers see only their own team, and employees see only themselves. Log every view and download of someone's data.
- Active time is not the same as productive time. Never score people or decide anything about them automatically.
- No secrets or real employee data in the repo. Settings come from environment variables (prefix `SHEPHERD_`).

## Code

The team knows only TypeScript, JavaScript and Python. Don't add other languages.

- `api/`: FastAPI on Python 3.12 with uv. From `api/`: `uv run ruff check .`, `uv run ruff format .`, `uv run pytest`.
- `agent/`: Windows app in TypeScript with Electron. From `agent/`: `npm run check`, `npm test`, `npm run build`. Rules go in `src/core/` with no Electron imports, everything else in `src/app/`. It must run in the user's session, because a Windows service can't see the desktop.
- `web/`: Next.js dashboard. From `web/`: `npm run build`. Call the API only through `lib/`, from the server. Keep `prefetch={false}` on links, because views of someone's data are logged.
- `infra/main.bicep`: check with `az bicep build -f infra/main.bicep`.
- Change [docs/activity-contract.md](docs/activity-contract.md) and `docs/samples/activity.json` first when the app and the API need a new field. Tests on both sides read the sample.
- Required CI job names (`API (lint + test)`, `Docker build (api)`, `Agent build`, `Dashboard build`, `Bicep build`) are used by branch protection. Renaming one means updating `scripts/setup-github.ps1` and the repo settings.

## Branches and deploys

- Pull requests go to `dev`. The maintainer merges `dev` into `main`.
- `Publish images` pushes images from `main` to ghcr.io (public). The maintainer runs `scripts/deploy.ps1`. GitHub never signs in to Azure.
- No role assignments in Bicep: the deployer has only Contributor.
- Images are tagged with the git tree hash of their folder, so unchanged services are not restarted.
