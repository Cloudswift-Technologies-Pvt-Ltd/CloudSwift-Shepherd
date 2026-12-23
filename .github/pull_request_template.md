## What this changes

<!-- One or two sentences. Link the issue: "Closes #123". -->

## Why

## How I tested it

- [ ] `uv run pytest` passes in `api/`
- [ ] `docker compose up --build` works locally (if containers changed)
- [ ] Tried it by hand: <!-- what you clicked or called -->

## Checklist

- [ ] No secrets, keys, `.env` files or real employee data in this PR
- [ ] Anything that touches an employee's laptop (remote access, commands, blocking, data collection) follows the rules in [CLAUDE.md](../CLAUDE.md#hard-rules)
- [ ] Docs updated if behaviour or setup changed
- [ ] Infra changes: I've told the maintainer, who deploys them with `deploy.ps1 -InfraOnly`
