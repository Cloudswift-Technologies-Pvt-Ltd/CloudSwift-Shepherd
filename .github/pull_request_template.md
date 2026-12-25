## What this changes

<!-- One or two sentences. Add the Plane task ID, for example SHEP-60. -->

## Why

## How I tested it

- [ ] `uv run pytest` passes in `api/`
- [ ] `docker compose up --build` works locally (if containers changed)
- [ ] Tried it by hand: <!-- what you clicked or called -->

## Checklist

- [ ] No secrets, keys, `.env` files or real employee data in this PR
- [ ] Anything that collects or shows employee data follows the rules in [CLAUDE.md](../CLAUDE.md#hard-rules)
- [ ] Docs updated if behaviour or setup changed
- [ ] Infra changes: I've told the maintainer, who deploys them with `deploy.ps1 -InfraOnly`
