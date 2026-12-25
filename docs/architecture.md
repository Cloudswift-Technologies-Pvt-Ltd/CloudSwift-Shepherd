# Architecture

| Part | Tech | Job | State |
|---|---|---|---|
| Windows app | Electron tray app, TypeScript | Start and end shifts, measure activity, send it to the API | Starter: tray icon only |
| API | FastAPI, Python 3.12 | Rules, storage, calculations and access control | Starter: health check and the activity format |
| Database | PostgreSQL | Everything that is stored | Not started |
| Dashboard | Next.js | Pages for admins, managers and employees | Starter: menu and empty pages |

## How activity travels

```mermaid
sequenceDiagram
    participant E as Employee
    participant W as Windows app
    participant A as API
    participant D as Dashboard

    E->>W: Start shift
    W->>A: shift_start
    loop About every minute
        W->>A: Activity (active, idle or locked, and app)
        A->>A: Refuse anything outside the shift
    end
    D->>A: Who is working now?
    E->>W: End shift, or the shift time ends
    W->>A: shift_end
    D->>A: Daily report
```

## Rules for the design

- **The API decides.** The app checks shift and consent, and the API checks again, so an old or changed app can't store personal time.
- **The API does the calculations.** The app and dashboard show its numbers, so they always match.
- **A tray app, not a Windows service.** Services can't see the user's desktop.
- **Offline is normal.** The app keeps activity encrypted and sends it later. Every item has its own ID, so sending twice is safe.
- **Times are stored in UTC** and shown in the employee's time zone. An overnight shift belongs to the day it started.
