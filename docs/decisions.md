# Decisions and open questions

## Decided

| Date | Decision | Why |
|---|---|---|
| 2026-12-23 | Build on MeshCentral rather than writing our own agent | The prototype already works on it, and it's Apache-2.0 |
| 2026-12-23 | API in FastAPI with uv | Same stack as CloudPulse, so people can move between the two |
| 2026-12-23 | Azure Container Apps, Bicep, GitHub Actions with OIDC | No servers to patch and no stored cloud passwords |
| 2026-12-23 | Only maintainers merge to `main`; squash merges | One reviewer of record per change; a clean history |
| 2026-12-23 | Work summaries (proposal 3) stay in CloudPulse | Keeps device management and people analytics apart |

## Open

- **Remote-session consent.** The prototype starts remote desktop "without notification". Proposal 5 wants employees told. Decide the default consent setting for each device group, and the emergency-access process.
- **MeshCentral database.** Move from NeDB on Azure Files to MongoDB before the pilot? (Recommended.)
- **Custom domain** for MeshCentral before any real laptop gets an agent.
- **Admin sign-in.** Entra ID single sign-on for MeshCentral and the API, or MeshCentral accounts with 2FA?
- **Data for predictions.** Where do metrics over time come from: an agent script that ships them, or a separate collector?
