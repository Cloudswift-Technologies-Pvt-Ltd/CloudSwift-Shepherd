# CloudSwift Shepherd

Shepherd is CloudSwift's internal tool for shifts, attendance and work activity. Employees start their shift in a small Windows app, and managers see how the shift went. Employees always know when it is on.

It answers five questions:

1. Did the employee start their shift?
2. How many hours did they work?
3. How much of that time was active, idle or on a break?
4. Which apps did they use?
5. Were there gaps nobody has explained?

## Where it stands

Just started. All three parts run and connect, but the features are not built yet.

| Part | Built with | Today |
|---|---|---|
| Windows app | TypeScript, Electron | A tray icon that says "Not monitoring". Records nothing |
| API | Python, FastAPI | Health check, and the format for activity data |
| Dashboard | TypeScript, Next.js | Menu and an empty page for each feature |
| Database | PostgreSQL | Not started |

## How it will work

1. An admin adds an employee and sets their shift.
2. The employee installs the Windows app, reads what is recorded and agrees.
3. They press **Start shift**. The tray icon shows that monitoring is on.
4. The manager sees who is working, idle, on a break, late or offline.
5. Monitoring stops when the shift ends, and the daily report is ready.

## Architecture

```mermaid
flowchart TB
    employee(["Employee"])
    manager(["Admin or manager"])

    subgraph agent["Windows app (Electron, TypeScript, on the employee's laptop)"]
        direction TB
        signin["<b>Sign-in and consent</b><br/>login, sign out<br/>what is recorded, agreement"]
        shift["<b>Shift and breaks</b><br/>start and end shift, reminder<br/>breaks with a reason"]
        tracker["<b>Activity tracker</b><br/>active, idle and locked time<br/>app in use, sleep and wake<br/>stops at shift end"]
        panel["<b>Tray icon and Today panel</b><br/>monitoring on or off<br/>shift, hours, idle, connection"]
        offline["<b>Offline storage and sync</b><br/>encrypted, sends when back online"]
        updates["<b>Signed updates</b><br/>checked before installing"]
        signin --> shift --> tracker --> offline
        signin ~~~ updates
        tracker --> panel
    end

    subgraph web["Dashboard (Next.js)"]
        direction TB
        people_page["<b>Employees</b><br/>add, edit, deactivate<br/>shifts, app version, consent status"]
        live["<b>Live team</b><br/>working, idle, on break, locked<br/>offline, late, not started"]
        day["<b>Employee day</b><br/>timeline, apps, gaps"]
        approvals["<b>Approvals</b><br/>break reasons, gap explanations"]
        reports_page["<b>Reports</b><br/>daily, Monday to Friday, team<br/>PDF, Excel, CSV"]
        mydata["<b>My data</b><br/>own records, who viewed them<br/>ask for a correction"]
    end

    subgraph api["Shepherd API (FastAPI)"]
        direction TB
        access["<b>Access control</b><br/>login, roles, sessions<br/>laptop keys, second factor for admins"]
        people["<b>Employees and shifts</b><br/>employee ID, team, manager<br/>shift times, work days"]
        intake["<b>Activity intake</b><br/>checks shift and consent<br/>removes duplicates"]
        calc["<b>Time calculations</b><br/>active, idle, locked, break<br/>missing time, time per app"]
        gaps["<b>Breaks and gaps</b><br/>gaps over 15 minutes<br/>explanations, approval history"]
        reports["<b>Report data</b><br/>per employee and team"]
        privacy["<b>Privacy</b><br/>access log, automatic deletion<br/>consent and correction records"]
        access --> people
        access --> intake --> calc --> gaps --> reports
        access --> privacy
    end

    db[("<b>PostgreSQL</b><br/>encrypted, daily backups")]

    subgraph later["After the pilot"]
        direction TB
        ext["<b>Browser extension</b><br/>website names, tab titles, time"]
        cal["<b>Microsoft and Google</b><br/>sign-in, calendars, shift scheduling"]
        extra["<b>Insights</b><br/>alerts, weekly emails, app categories<br/>trends, app health"]
    end

    employee --> agent
    employee -->|own data only| web
    manager -->|"managers: own team<br/>admins: everyone"| web
    agent ==>|"HTTPS<br/>activity only during a started shift"| api
    web ==>|HTTPS| api
    api --> db
    ext -.-> api
    cal -.-> api
    api -.-> extra

    classDef app fill:#e0f2fe,stroke:#0369a1,color:#0c2233
    classDef apiBox fill:#dcfce7,stroke:#15803d,color:#0b2714
    classDef webBox fill:#ede9fe,stroke:#6d28d9,color:#231046
    classDef store fill:#fef3c7,stroke:#b45309,color:#3b2204
    classDef laterBox fill:#f3f4f6,stroke:#6b7280,color:#1f2937,stroke-dasharray:4 4
    class signin,shift,tracker,panel,offline,updates app
    class access,people,intake,calc,gaps,reports,privacy apiBox
    class people_page,live,day,approvals,reports_page,mydata webBox
    class db store
    class ext,cal,extra laterBox
```

This is the full plan, not what exists today. Dashed boxes come after the pilot. Every feature is listed in the [product spec](docs/product.md), and there is more in [docs/architecture.md](docs/architecture.md).

## Folders

| Folder | What it is |
|---|---|
| [agent/](agent/) | Windows app |
| [api/](api/) | API |
| [web/](web/) | Dashboard |
| [infra/](infra/) | Azure resources as Bicep |
| [scripts/](scripts/) | GitHub setup and Azure deploy |
| [docs/](docs/) | [Product spec](docs/product.md), [folder structure](docs/structure.md), [team](docs/roles.md), [activity contract](docs/activity-contract.md), [privacy](docs/privacy.md), [decisions](docs/decisions.md), [Azure](docs/azure.md) |

## What it never does

- Record keystrokes, the webcam or the microphone
- Take screenshots or record the screen
- Read messages, emails, files or page content
- Run hidden, or record anything outside a started shift

## Run it locally

Install [Node.js](https://nodejs.org/) 24 and [uv](https://docs.astral.sh/uv/). Open a terminal for each part, starting from the main folder.

**1. API**

```powershell
cd api
uv sync
uv run uvicorn app.main:app --reload
```

Open http://localhost:8000/docs.

**2. Dashboard**

```powershell
cd web
npm install
npm run dev
```

Open http://localhost:3000. It shows "API: ok" when it can reach the API.

**3. Windows app**

```powershell
cd agent
npm install
npm start
```

Look for a grey ring near the clock. It may be behind the **^** arrow. The first start is slow, because it downloads Electron.

The checks to run before each pull request are in [CONTRIBUTING.md](CONTRIBUTING.md#every-task).

## Contributors

| Person | Works on |
|---|---|
| [Nithin](https://github.com/0xnithinmys) | Maintainer |
| [Monisha](https://github.com/monisha011) | Windows app and hosting |
| [Anirudh](https://github.com/AnirudhsGopal18) | API and database |
| [Varshitha](https://github.com/varshithar306) | Dashboard and reports |

## Branches

| Branch | Use |
|---|---|
| `dev` | Daily work. Open pull requests here |
| `main` | Finished work, ready to deploy |

Read [CONTRIBUTING.md](CONTRIBUTING.md) before your first pull request. For security problems, see [SECURITY.md](SECURITY.md).

## License

Proprietary. © CloudSwift Technologies Pvt Ltd. See [LICENSE](LICENSE).
