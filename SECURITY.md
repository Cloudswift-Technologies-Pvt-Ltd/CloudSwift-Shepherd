# Security

Shepherd holds records of when and how people work, so a security bug here is serious.

## Reporting a problem

Don't open a public issue. Use **Security > Advisories > New draft advisory** on GitHub, or message the maintainer directly. Say what you found, how to reproduce it and what someone could do with it.

## If a secret or employee data leaks

1. Tell the maintainer immediately.
2. Replace the secret and turn the old one off. Deleting the commit is not enough, because copies remain.
3. If employee data was exposed, the maintainer checks who must be told.

## Rules that protect the data

- HTTPS everywhere. The database is encrypted and not open to the internet.
- Passwords are stored only as strong hashes. Admins also need a second factor.
- Each laptop has its own key, which an admin can turn off.
- Every view and download of someone's data is logged.
- Images on ghcr.io are public, so they must never contain secrets.
- GitHub holds no Azure credentials. Only the maintainer deploys.
