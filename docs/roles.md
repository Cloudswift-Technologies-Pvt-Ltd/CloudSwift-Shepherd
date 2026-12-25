# Team and tasks

| Person | GitHub | Owns |
|---|---|---|
| Nithin (maintainer) | `@0xnithinmys` | Decisions, reviews, merges, releases and Azure access |
| Monisha | `@monisha011` | Windows app (`agent/`) and hosting (`infra/`) |
| Anirudh | `@AnirudhsGopal18` | API and database (`api/`) |
| Varshitha | `@varshithar306` | Dashboard and reports (`web/`) |

Every task below is a work item in the **CloudSwift Shepherd** project (`SHEP`) on [Plane](https://app.plane.so/cloudswift/). The title starts with the ID used here.

**First thing, all three interns:** agree on the [activity contract](activity-contract.md) before writing code that depends on it.

## Plan

Dates are targets. If work slips, move the pilot. Don't skip consent or security tasks.

| Week | Dates | Monisha | Anirudh | Varshitha | Nithin |
|---|---|---|---|---|---|
| 1 | 28 Dec – 1 Jan | A1 Windows app project and tray icon | B1 API layout · B2 PostgreSQL and migrations | D1 Dashboard project and layout | M1 Confirm the open decisions · M2 Kick-off with the team |
| 2 | 4 Jan – 8 Jan | A2 Sign in and connect the laptop · A3 Monitoring notice and consent screen | B3 Login, roles and sessions · B4 Employees, teams and shifts · B5 Laptops and consent records | D2 Login and first password change | Reviews and merges |
| 3 | 11 Jan – 15 Jan | A4 Start shift and End shift | B6 Shift start and end | D3 Employee management | M3 Employee notice and agreement |
| 4 | 18 Jan – 22 Jan | A5 Active, idle and locked time · A6 App in use and time per app | B7 Receive activity · B8 Time calculations | D4 Live team page | Reviews and merges |
| 5 | 25 Jan – 29 Jan | A7 Breaks with reasons · A8 Offline storage and sync | B9 Breaks, gaps and approvals | D5 Employee day page · D6 Breaks and gap approvals | Reviews and merges |
| 6 | 1 Feb – 5 Feb | A9 Today panel · A10 Azure hosting, database and backups | B10 Daily and weekly report data | D7 Daily report | Reviews and merges |
| 7 | 8 Feb – 12 Feb | A11 Installer and safe updates | B11 Access log, deletion and corrections | D8 Monday to Friday reports · D9 My data page | M4 Release check |
| 8 | 15 Feb – 19 Feb | Fix problems | Fix problems | Fix problems | M5 Pilot with 3 volunteers, Monday to Friday |

## Monisha: Windows app and hosting

| ID | Week | Task | Done when | Needs |
|---|---|---|---|---|
| A1 | 1 | **Windows app project and tray icon.** C#/.NET tray app in agent/ with a test project and a CI job. | CI builds it and runs its tests, and the tray icon shows "Not monitoring". | - |
| A2 | 2 | **Sign in and connect the laptop.** Sign-in window. The app registers the laptop with the API and stores its key encrypted. | A test employee signs in once, and an admin sees the laptop as connected. | B3, B5 |
| A3 | 2 | **Monitoring notice and consent screen.** Show exactly what is recorded, and record the employee's agreement. | Nothing is recorded until the employee accepts, and the API has the date and notice version. | B5 |
| A4 | 3 | **Start shift and End shift.** Both buttons, a reminder at shift start, and an icon that clearly shows when monitoring is on. | Recording starts only after Start shift and stops by itself at shift end. | B6 |
| A5 | 4 | **Active, idle and locked time.** Measure all three, with the idle limit set by the API. Handle sleep, wake and restart. | A one-hour test with a lock, a sleep and an idle period matches a stopwatch to within a minute. | A4 |
| A6 | 4 | **App in use and time per app.** Record the program name of the app in front. No window titles. | Switching between three apps gives the right time for each. | A5 |
| A7 | 5 | **Breaks with reasons.** Start and End break, with the reasons in the product spec. | Nothing is recorded during a break, and its reason reaches the API. | A4, B9 |
| A8 | 5 | **Offline storage and sync.** Keep activity encrypted on the laptop while offline, then send it. | After an hour offline everything arrives once, with no duplicates. | B7 |
| A9 | 6 | **Today panel.** Show the shift, hours worked, idle time, break time and connection status. | The numbers match the dashboard for the same day. | B8 |
| A10 | 6 | **Azure hosting, database and backups.** PostgreSQL encrypted at rest, HTTPS and daily backups in Bicep, with secrets kept out of the repo. | The API runs on Azure with the database, and one restore has been tested. | B2 |
| A11 | 7 | **Installer and safe updates.** One signed installer. Updates are checked before they are installed. | It installs without a Windows warning, and a changed update file is refused. | A2 |

## Anirudh: API

| ID | Week | Task | Done when | Needs |
|---|---|---|---|---|
| B1 | 1 | **API layout.** Finish PR #9: routers, services, errors and logging, without the old laptop pages. | Merged into dev, and the guide in api/README.md works for a new endpoint. | - |
| B2 | 1 | **PostgreSQL and migrations.** SQLAlchemy and Alembic, with a local database in docker-compose. | alembic upgrade head works on an empty database, locally and in CI. | B1 |
| B3 | 2 | **Login, roles and sessions.** Temporary password that must be changed, strong password hashing, lockout, expiry, and a second factor for admins. Roles: admin, manager, employee. | Tests prove each role sees only what it should, and repeated wrong passwords lock the login. | B2 |
| B4 | 2 | **Employees, teams and shifts.** Add, edit and deactivate employees, with employee ID, team, manager, shift times and work days. | An admin can add an employee with a shift, including an overnight one. | B3 |
| B5 | 2 | **Laptops and consent records.** Register a laptop, record its app version and last connection, and store consent. | An admin can disconnect a laptop, and it can no longer send data. | B3 |
| B6 | 3 | **Shift start and end.** Record starts and ends. Work out on time, late, not started and left early. | Each status has a test, and a forgotten shift closes at its end time. | B4 |
| B7 | 4 | **Receive activity.** Accept batches as described in the activity contract. | Repeated data is stored once, and anything outside a started shift is refused. | B6 |
| B8 | 4 | **Time calculations.** Work out active, idle, locked, break and missing time for a day. | Tests cover overlaps, sleep, an overnight shift and two laptops. | B7 |
| B9 | 5 | **Breaks, gaps and approvals.** Store breaks and their reasons. Find gaps over 15 minutes. Employees explain them, and managers approve or reject reasons and explanations. | Nobody can approve their own break or gap, and the history is kept. | B8 |
| B10 | 6 | **Daily and weekly report data.** Everything the daily, weekly and team reports need. | Totals for a sample week match a hand-worked example. | B8, B9 |
| B11 | 7 | **Access log, deletion and corrections.** Log who viewed whose data, delete old data automatically, and accept correction requests. | Every view of someone's data is logged, and data past its limit is gone. | B4 |

## Varshitha: dashboard

| ID | Week | Task | Done when | Needs |
|---|---|---|---|---|
| D1 | 1 | **Dashboard project and layout.** Next.js app in web/ with navigation, shared components and a CI job. | CI builds it, and it shows the API's health status. | - |
| D2 | 2 | **Login and first password change.** Login page, second factor for admins, and a forced change of a temporary password. | Each role lands on the right page after login. | B3 |
| D3 | 3 | **Employee management.** Add, edit and deactivate people. Show laptop connection, app version, last seen and consent. | Nithin can add an employee without help from a developer. | B4, B5 |
| D4 | 4 | **Live team page.** Counts and a table: total employees, working, idle, on break, locked, offline, late or not started, with the current app and time. | A change on a test laptop shows within 60 seconds. | B6, B7 |
| D5 | 5 | **Employee day page.** Timeline, time per app, breaks and gaps for one day. | It explains every minute of a test shift. | B8 |
| D6 | 5 | **Breaks and gap approvals.** Employees explain gaps. Managers see break history, and approve or reject break reasons and gap explanations. | Unresolved gaps show on the team page until they are handled. | B9 |
| D7 | 6 | **Daily report.** One report per employee per shift, with PDF, Excel and CSV downloads. | It has every field in the product spec. Only the person's manager and admins can download it, and downloads are logged. | B10 |
| D8 | 7 | **Monday to Friday reports.** One for each employee and one for the team, with date filters and downloads. | Totals match the five daily reports. | B10, D7 |
| D9 | 7 | **My data page.** Employees see their own records, who viewed them, and can ask for a correction. | An employee sees only their own data. | B11 |

## Nithin: maintainer

| ID | Week | Task | Done when | Needs |
|---|---|---|---|---|
| M1 | 1 | **Confirm the open decisions.** Answer the open questions in docs/decisions.md, starting with personal laptops. | Each answer is written in docs/decisions.md. | - |
| M2 | 1 | **Kick-off with the team.** Explain the new product, the task list and how to send work to dev. | Everyone knows their first task and has the project running. | - |
| M3 | 3 | **Employee notice and agreement.** Complete docs/privacy.md and have a lawyer check it. | The lawyer has approved the notice and the written agreement. | M1 |
| M4 | 7 | **Release check.** Test the whole flow on Azure, and check the security and privacy tasks are finished. | All first-release tasks are done and nothing serious is open. | - |
| M5 | 8 | **Pilot with 3 volunteers, Monday to Friday.** Three people who agreed in writing use it for a full week. | Hours are checked with each person every day, and problems are listed. | M3, M4 |

## After the pilot

| ID | Task | Owner |
|---|---|---|
| L1 | **Websites and tab titles.** Chrome and Edge extension: site name, cleaned-up tab title and time. Skips private windows, banking and health sites. | Monisha |
| L2 | **List of all open apps.** Show the apps that are open, not only the one in front. | Monisha |
| L3 | **Meetings and calls.** Stop calls and meetings showing as idle. | Monisha |
| L4 | **Google and Microsoft sign-in.** Let people sign in with their work account. | Anirudh |
| L5 | **Alerts and weekly emails.** Tell admins and managers about late or missing shifts, long gaps and unusual activity, and email the weekly report. | Anirudh |
| L6 | **App categories.** Work, neutral and non-work apps, set for each role. | Varshitha |
| L7 | **Trends.** Compare weeks, teams and departments. | Varshitha |
| L8 | **Shift scheduling and calendars.** Custom and changing shifts, linked to Outlook or Google Calendar. | Anirudh |
| L9 | **App health.** Show laptops where the app is out of date, stopped or not sending data. | Monisha |

## Working together

- Move your task through **Todo → In Progress → In Review → Done** in Plane.
- Post a short update every working day: done, next, and anything blocking you.
- When your work needs someone else's unfinished API, build against the contract with sample data.
