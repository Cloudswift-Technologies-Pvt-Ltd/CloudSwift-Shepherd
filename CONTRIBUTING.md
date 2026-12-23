# Contributing to Shepherd

This repo is internal to CloudSwift. This page is everything you need to make a change and get it live.

## The rules

1. **Work in your fork.** Contributors have the **Triage** role: you can manage issues and PRs, but you can't push to this repo. You push to your own fork and open a pull request from it.
2. **CI must be green** before a PR can be merged.
3. **Only the maintainer merges.** You open the PR and respond to review. The maintainer approves and squash-merges it.
4. **Merged means deployed to staging.** Treat every merge as a release to staging.
5. **No secrets in git.** No keys, passwords, `.env` files, connection strings or real employee data, not even in a branch you'll delete later. If one slips in, tell a maintainer straight away: deleting the commit isn't enough, the secret must be rotated.
6. **Respect employees.** Anything that touches a laptop follows the [hard rules in CLAUDE.md](CLAUDE.md#hard-rules). Label those PRs `privacy review`.

## First-time setup

1. Get access: the maintainer adds you to the GitHub org with the **Triage** role on this repo. Then read [docs/roles.md](docs/roles.md) to find your role and tasks.
2. Install: Git, Docker Desktop, [uv](https://docs.astral.sh/uv/), and the GitHub CLI (`gh`). Sign in with `gh auth login`.
3. Fork, clone and run. `gh repo fork` makes your private fork, clones it, and adds this repo as `upstream`:

   ```powershell
   gh repo fork Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd --clone
   cd CloudSwift-Shepherd
   git remote -v        # origin = your fork, upstream = CloudSwift
   docker compose up --build
   ```

   Your fork stays private. If you leave the org, GitHub deletes it.

4. For API work:

   ```powershell
   cd api
   copy .env.example .env
   uv sync
   uv run pytest
   ```

## Making a change

```powershell
# Start from the latest CloudSwift main, not your fork's old copy
git switch main
git pull upstream main
git push origin main

git switch -c feat/assistant-firewall-query     # or fix/..., chore/..., docs/...

# ...work, then check:
cd api; uv run ruff check .; uv run ruff format .; uv run pytest; cd ..

git add -A
git commit -m "feat(api): answer firewall-off questions in the assistant"
git push -u origin HEAD                          # to your fork

# Open the PR against CloudSwift's main
gh pr create --repo Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd --base main --fill
```

If `main` moves while your PR is open, update your branch:

```powershell
git fetch upstream
git rebase upstream/main
git push --force-with-lease
```

Leave **Allow edits by maintainers** ticked on the PR, so the maintainer can make small fixes before merging.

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
- Reply to every comment, either with a change or with a reason. The maintainer won't merge while conversations are unresolved.
- If you push after an approval, ask for a fresh review: the final code must be the reviewed code.

## Releasing to production

Maintainers only:

1. Check that staging looks right.
2. Publish a GitHub release with a tag like `v0.3.0` and generated notes: `gh release create v0.3.0 --generate-notes`.
3. The **Deploy** workflow deploys to production. Watch it in the Actions tab. Only the maintainer can publish releases, because contributors don't have Write access.

## Dependencies

Dependabot opens weekly PRs for Python packages, Docker base images and GitHub Actions. Review them like any other PR.

- Add a Python package: `cd api; uv add <package>`. Commit both `pyproject.toml` and `uv.lock`.
- Upgrade MeshCentral: change `MESHCENTRAL_VERSION` in [meshcentral/Dockerfile](meshcentral/Dockerfile) and test locally first. Every agent reconnects after the deploy.

## Need help?

Ask in the team channel, or open a draft PR early and ask in it.
