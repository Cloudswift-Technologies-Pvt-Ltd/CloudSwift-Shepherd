# Contributing to Shepherd

## Contributors

| Person | GitHub | Works in |
|---|---|---|
| Nithin (maintainer) | [@0xnithinmys](https://github.com/0xnithinmys) | Reviews, merges, releases, `scripts/` |
| Monisha | [@monisha011](https://github.com/monisha011) | `agent/`, `infra/` |
| Anirudh | [@AnirudhsGopal18](https://github.com/AnirudhsGopal18) | `api/` |
| Varshitha | [@varshithar306](https://github.com/varshithar306) | `web/` |

Stay in your own folders. If you need a change in someone else's, ask them first. The [folder structure](docs/structure.md) shows where everything goes.

## The rules

1. **Work only on what the maintainer has given you.** Wait for instructions before starting.
2. **Send pull requests to `dev`,** never to `main`.
3. **One task, one pull request.** Aim for under 400 changed lines.
4. **CI must be green,** and new logic needs tests.
5. **Only the maintainer merges.**
6. **No secrets or real employee data in git.** If one slips in, tell the maintainer straight away, because it must be replaced, not just deleted.
7. **Follow the [hard rules](CLAUDE.md#hard-rules).** Label anything that collects or shows employee data `privacy review`.

## First-time setup

Everyone needs Git and the [GitHub CLI](https://cli.github.com/). Then:

```powershell
gh auth login
gh repo fork Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd --clone
cd CloudSwift-Shepherd
git fetch upstream
git switch -c dev upstream/dev
```

`origin` is your fork and `upstream` is CloudSwift.

**Already have a clone from before 25 December?** The project was restarted, so make a fresh branch: `git fetch upstream`, then `git switch -C dev upstream/dev`. This replaces your local `dev`, so save any work there first.

## Run your part

Each block starts from the main folder.

**API:** needs [uv](https://docs.astral.sh/uv/)

```powershell
cd api
uv sync
uv run uvicorn app.main:app --reload      # http://localhost:8000/healthz
```

**Dashboard:** needs [Node.js](https://nodejs.org/) 24

```powershell
cd web
npm install
npm run dev                               # http://localhost:3000
```

It shows "API: ok" when the API is running too.

**Windows app:** needs the [.NET 10 SDK](https://dotnet.microsoft.com/download)

```powershell
cd agent
dotnet run --project Shepherd.App         # look for the icon near the clock
```

## Every task

```powershell
# 1. Start from the latest dev
git switch dev
git pull upstream dev
git switch -c feat/shift-start

# 2. Work, then run the checks below

# 3. Commit and push to your fork
git add -A
git commit -m "feat(api): record shift start"
git push -u origin HEAD

# 4. Open the pull request into dev
gh pr create --repo Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd --base dev --fill
```

| Part | Checks to run before you push |
|---|---|
| `api/` | `uv run ruff check .`, `uv run ruff format .`, `uv run pytest` |
| `web/` | `npm run build` |
| `agent/` | `dotnet build Shepherd.slnx`, `dotnet test Shepherd.slnx` |
| `infra/` | `az bicep build -f infra/main.bicep` |

If `dev` moves while your pull request is open: `git fetch upstream`, `git rebase upstream/dev`, then `git push --force-with-lease`.

**Branch names:** `feat/`, `fix/`, `docs/`, `infra/` or `chore/`, then a short description.
**Pull request titles:** `feat(api): ...`, `fix(agent): ...`, `feat(web): ...`. The title becomes the commit message.

## Review

- Reply to every comment with a change or a reason.
- The maintainer merges it.

## Releases (maintainer)

1. Open a pull request from `dev` to `main` and merge it when CI is green. Then bring `dev` up to date: `git switch dev`, `git pull origin main`, `git push`.
2. Wait for **Publish images**, then run `.\scripts\deploy.ps1`. See [docs/azure.md](docs/azure.md).
