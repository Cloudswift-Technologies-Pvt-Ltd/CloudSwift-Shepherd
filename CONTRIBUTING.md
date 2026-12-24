# Contributing to Shepherd

This repo is internal to CloudSwift. This page is everything you need to make a change and get it live.

## The rules

1. **Never push to `main`.** Every change goes through a pull request. `main` is protected.
2. **CI must be green** before a PR can be merged.
3. **Only maintainers merge.** You open the PR and respond to review. A maintainer approves and squash-merges it.
4. **Merged means deployed to staging.** Treat every merge as a release to staging.
5. **No secrets in git.** No keys, passwords, `.env` files, connection strings or real employee data, not even in a branch you'll delete later. If one slips in, tell a maintainer straight away: deleting the commit isn't enough, the secret must be rotated.
6. **Respect employees.** Anything that touches a laptop follows the [hard rules in CLAUDE.md](CLAUDE.md#hard-rules). Label those PRs `privacy review`.

## First-time setup

1. Get access: ask a maintainer to add you to the GitHub org with **Write** access to this repo. Then read [docs/roles.md](docs/roles.md) to find your role and tasks.
2. Install: Git, Docker Desktop, [uv](https://docs.astral.sh/uv/), and the GitHub CLI (`gh`).
3. Clone and run:

   ```powershell
   gh repo clone Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd
   cd CloudSwift-Shepherd
   docker compose up --build
   ```

4. For API work:

   ```powershell
   cd api
   copy .env.example .env
   uv sync
   uv run pytest
   ```

## Making a change

```powershell
git switch main
git pull
git switch -c feat/assistant-firewall-query     # or fix/..., chore/..., docs/...

# ...work, then check:
cd api; uv run ruff check .; uv run ruff format .; uv run pytest; cd ..

git add -A
git commit -m "feat(api): answer firewall-off questions in the assistant"
git push -u origin HEAD
gh pr create --fill
```

### Branch names

`feat/...`, `fix/...`, `chore/...`, `docs/...`, `infra/...`, followed by a short description in kebab-case.

### PR titles

PRs are squash-merged, so the PR title becomes the commit on `main`. Write it as a [Conventional Commit](https://www.conventionalcommits.org/):

```
feat(api): add lost-device lock endpoint
fix(meshcentral): keep config on restart
chore(deps): bump fastapi
infra: add Key Vault
```

### Keep PRs small

One idea per PR. Under 400 changed lines gets a fast, careful review. A big PR gets a slow, shallow one.

## What CI checks

| Check | What it runs |
|---|---|
| API (lint + test) | `ruff check`, `ruff format --check`, `pytest` in `api/` |
| Docker build (api) | builds `api/Dockerfile` |
| Docker build (meshcentral) | builds `meshcentral/Dockerfile` |
| Bicep build | compiles `infra/` |

Run the same commands locally before you push and you'll rarely see a red build.

## Review

- Code owners ([.github/CODEOWNERS](.github/CODEOWNERS)) are requested automatically.
- Reply to every comment, either with a change or with a reason. The PR can't merge while conversations are unresolved.
- New commits after an approval reset it, so the final code is always the reviewed code.

## Releasing to production

Maintainers only:

1. Check that staging looks right.
2. Publish a GitHub release with a tag like `v0.3.0` and generated notes: `gh release create v0.3.0 --generate-notes`.
3. The **Deploy** workflow waits for approval on the `production` environment. Approve it in the Actions tab.

## Dependencies

Dependabot opens weekly PRs for Python packages, Docker base images and GitHub Actions. Review them like any other PR.

- Add a Python package: `cd api; uv add <package>`. Commit both `pyproject.toml` and `uv.lock`.
- Upgrade MeshCentral: change `MESHCENTRAL_VERSION` in [meshcentral/Dockerfile](meshcentral/Dockerfile) and test locally first. Every agent reconnects after the deploy.

## Need help?

Ask in the team channel, or open a draft PR early and ask in it.

## Enrol a test laptop (local, Windows)

1. Install Docker Desktop and Git. Start Docker Desktop.
2. In the project folder, run `docker compose up --build` and leave it running.
3. In a second terminal in the same folder, run:

   ```powershell
   docker compose exec meshcentral sed -i 's/localhost/127.0.0.1/' /opt/meshcentral/meshcentral-data/config.json
   docker compose exec meshcentral sed -i '/tlsOffload/d' /opt/meshcentral/meshcentral-data/config.json
   docker compose restart meshcentral
   ```

   This is needed because `localhost` starts MeshCentral in LAN mode, and the agent needs HTTPS.
4. Open `https://127.0.0.1:8080` and accept the certificate warning (local only).
5. Create an account (the first one becomes admin) and set up two-factor sign-in. Save the backup codes privately.
6. Create a device group, choose **Add Agent** and download **Windows x86-64**.
7. In Edge, choose **Keep** and **Keep anyway**. Run the file as administrator and click **Install**. Only do this for the agent from your own local server, on a test laptop.
8. Refresh **My Devices**. The laptop should be listed and online.
