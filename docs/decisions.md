# Decisions and open questions

## Decided

| Date | Decision | Why |
|---|---|---|
| 2026-12-25 | Shepherd becomes a shift and work activity tool. The laptop-management plan and MeshCentral are dropped | Managers need to see shifts and work, not laptop health |
| 2026-12-25 | Windows app in Electron with TypeScript, API in FastAPI, dashboard in Next.js | The team knows TypeScript, JavaScript and Python. Electron can already read idle, lock and sleep. The app is bigger than a C# one would be |
| 2026-12-25 | Employees press Start shift, and monitoring stops at shift end | Clear to everyone, and nothing personal is recorded |
| 2026-12-25 | App names in the first release. Websites and tab titles after the pilot | They need a browser extension and carry the most privacy risk |
| 2026-12-25 | No Jira or GitHub connection | The employees don't use them |
| 2026-12-25 | Daily work goes to `dev`, finished work to `main` | Keeps `main` ready to deploy |
| 2026-12-23 | Azure Container Apps and Bicep, images on ghcr.io, deployed by the maintainer | No servers to look after, and no Azure credentials in GitHub |

## Open

- **Personal laptops.** Employees use their own. Proposed: a separate Windows account for work, used only during shifts, with written agreement. The alternative is company laptops.
- **People who don't agree.** How will they record their hours instead?
- **How long to keep data.** Proposed: 14 days of detail. Daily totals need a period too.
- **Main work apps.** Which ones do employees use most, and is there a ticket system?
- **Public repo.** Should it be private? On the free GitHub plan, that also turns off protection for `main`.
- **Law.** A lawyer must confirm what India's data protection and working-hours laws require.
