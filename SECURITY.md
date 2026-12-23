# Security

Shepherd can see and control employees' laptops, so a security bug here is serious.

## Reporting a problem

Don't open a public issue or post it in a shared channel.

- Use GitHub's **Report a vulnerability** button: Security tab > Advisories > New draft advisory.
- Or message a maintainer directly.

Include what you found, how to reproduce it, and what someone could do with it.

## If a secret leaks

If a key, password or token is committed, pasted into a PR or shown in a log:

1. Tell a maintainer immediately.
2. The secret is **rotated** (a new one is issued and the old one revoked). Removing it from git history is not enough, because forks, clones and caches keep it.

## How the pipeline stays safe

- GitHub signs in to Azure with OIDC: there are no Azure passwords stored in GitHub.
- Staging and production use separate Azure identities, and each can touch only its own resource group.
- Only the maintainer has Write access, so only the maintainer can merge, release or deploy to production. Contributors work from forks.
- Container Apps pull images with a managed identity: there are no registry passwords.
