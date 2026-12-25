# Folder structure

```text
CloudSwift-Shepherd/
├── agent/                      Windows app (C#/.NET 10): Monisha
│   ├── Shepherd.App/           Windows, tray icon and anything that calls Windows
│   │   ├── SignIn/             Login, monitoring notice, consent
│   │   ├── Shifts/             Start and end shift, breaks, reminder
│   │   ├── Tracking/           Reads idle time, lock state and the app in use
│   │   ├── Today/              Today panel
│   │   └── Updates/            Signed updates
│   ├── Shepherd.Core/          Rules with no Windows calls, so they can be tested
│   │   ├── Contract.cs         What is sent to the API
│   │   ├── Shifts/             When recording is allowed
│   │   ├── Tracking/           Turns readings into spans of time
│   │   └── Storage/            Encrypted offline storage and sync
│   └── Shepherd.Core.Tests/
├── api/                        API (FastAPI, Python 3.12): Anirudh
│   ├── app/
│   │   ├── core/               Shared parts: errors, logging, security, database
│   │   ├── models/             What requests and responses look like
│   │   ├── routers/            One file per area: auth, employees, devices, activity,
│   │   │                       breaks, team, reports, privacy
│   │   └── services/           The rules: shifts, timesheet, gaps, reports, retention
│   └── tests/
├── web/                        Dashboard (Next.js): Varshitha
│   ├── app/                    One folder per page: login, employees, approvals,
│   │                           reports, my-data. The home page is the live team
│   ├── components/             Shared parts of pages
│   └── lib/                    Calls to the API
├── docs/                       Product, architecture and guides
│   └── samples/                Example data that the app and API tests both use
├── infra/                      Azure (Bicep): Monisha
└── scripts/                    GitHub setup and deploy: Nithin
```

## Where new code goes

| You are adding | Put it in |
|---|---|
| An API endpoint | `api/app/routers/`, then register it in `api/app/main.py` |
| A calculation or rule | `api/app/services/`, with a test. Never in the dashboard |
| A new field between the app and API | [activity-contract.md](activity-contract.md) and `samples/activity.json` first, then `Contract.cs` and `api/app/models/activity.py` |
| Something that calls Windows | `agent/Shepherd.App/` |
| Windows app logic | `agent/Shepherd.Core/`, with a test |
| A dashboard page | `web/app/<page>/page.tsx`, and a link in `web/components/nav.tsx` |
| A call from the dashboard to the API | `web/lib/` |

Files marked "Not built yet" are starting points. Replace them when you build that part.
