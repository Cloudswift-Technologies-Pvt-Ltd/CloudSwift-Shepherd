# Folder structure

```text
CloudSwift-Shepherd/
├── agent/                      Windows app (Electron, TypeScript): Monisha
│   ├── src/app/                Tray icon, windows and anything that uses Electron
│   │   ├── sign-in/            Login, monitoring notice, consent
│   │   ├── shifts/             Start and end shift, breaks, reminder
│   │   ├── tracking/           Reads idle time, lock state and the app in use
│   │   ├── today/              Today panel
│   │   └── updates/            Signed updates
│   ├── src/core/               Rules with no Electron, so they can be tested
│   │   ├── contract.ts         What is sent to the API
│   │   ├── shifts/             When recording is allowed
│   │   ├── tracking/           Turns readings into spans of time
│   │   └── storage/            Encrypted offline storage and sync
│   ├── assets/                 Icons
│   └── tests/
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
| A new field between the app and API | [activity-contract.md](activity-contract.md) and `samples/activity.json` first, then `agent/src/core/contract.ts` and `api/app/models/activity.py` |
| Something that uses Electron or Windows | `agent/src/app/` |
| Windows app logic | `agent/src/core/`, with a test |
| A dashboard page | `web/app/<page>/page.tsx`, and a link in `web/components/nav.tsx` |
| A call from the dashboard to the API | `web/lib/` |

Files marked "Not built yet" are starting points. Replace them when you build that part.
