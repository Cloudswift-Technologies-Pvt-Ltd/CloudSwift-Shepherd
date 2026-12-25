# Team roles and tasks

Four roles: one maintainer and three interns. Each intern owns one area from start to finish. Each task below is roughly one pull request. Work through them in order, because later tasks build on earlier ones.

| Role | Person | GitHub | Owns |
|---|---|---|---|
| Maintainer | Nithin | `@0xnithinmys` | The repo, reviews, merges, releases, Azure access |
| Intern 1: Platform & Security | Monisha | `@monisha011` | MeshCentral, Azure, remote-access safety, zero-trust (proposals 4, 5) |
| Intern 2: Backend & IT Assistant | Anirudh | `@AnirudhsGopal18` | Shepherd API, MeshCentral client, chat assistant, lost devices (proposals 1, 6) |
| Intern 3: Monitoring & AI | Varshitha | `@varshithar306` | Device metrics, predictions, anomaly detection, self-healing (proposal 2) |

Work summaries (proposal 3) belong to CloudPulse, not this repo.

## Where the tasks live

Every task is a work item in the **CloudSwift Shepherd** project (ID prefix `SHEP`) in the CloudSwift workspace on [Plane](https://app.plane.so/cloudswift/). Each one has the full brief: why, what to build, steps, acceptance criteria, dependencies and how to deliver it. Each week is a Plane cycle, and month 2 work waits in the backlog with the `month 2` label. Ask the maintainer for an invite if you can't see it.

Put the task ID (for example `SHEP-28`) in your PR description.

## One-month plan

**Start date:** Monday 28 December 2026. Month 1 covers **Phase 1 and Phase 2** for every intern. Phase 3 is month 2, or a stretch goal for anyone who finishes early.

| Week | Dates | Maintainer | Intern 1: Platform & Security | Intern 2: Backend & Assistant | Intern 3: Monitoring & AI |
|---|---|---|---|---|---|
| **1** | 28 Dec – 3 Jan | First Azure deploy, add interns, kick-off | 1.1 Local stack + enrol a laptop · 1.2 Health checks · **1.14 Prototype features check on Azure** | 2.1 API layout · **2.4 MeshCentral client** (top priority) | 3.1 Metrics design note · 3.2 Agent collector script |
| **2** | 4 – 10 Jan | Review PRs daily · decide open questions | 1.3 MongoDB · 1.4 Custom domain · 1.5 Backups | 2.2 Database · 2.3 Admin sign-in and roles · 2.5 Audit log | 3.3 Ingest endpoint and storage · 3.4 Health charts |
| **3** | 11 – 17 Jan | Mid-month demo on Azure | 1.6 Employee consent · 1.7 View vs control notice · 1.8 IT Admins only | 2.6 Choose LLM · 2.7 `/assistant/ask` · 2.8 Permission filter | 3.5 Rule-based alerts · 3.6 Anomaly detection |
| **4** | 18 – 24 Jan | Final review · deploy and tag **v0.1.0** | 1.9 Emergency access · 1.10 Audit report · 1.15 Website blocking | 2.9 Chat box in dashboard · 2.10 Question log · Integration: assistant uses alerts (with Intern 3) | 3.8 Plain-English alerts · 3.9 Approved actions list |

### Milestones

| End of | Everyone can see |
|---|---|
| Week 1 | Shepherd live on Azure with every prototype feature checked and working; every intern runs the stack locally; MeshCentral client merged |
| Week 2 | Platform solid (MongoDB, domain, backups); API has a database, sign-in and audit log; a test laptop sends metrics every 5 minutes |
| Week 3 | Remote sessions need employee consent; the assistant answers "which laptops have the firewall off?"; first alerts fire |
| Week 4 | Website blocking pushed from the repo; demo of everything above, end to end; **v0.1.0** deployed |

### Month 2 (Phase 3)

- Intern 1: zero-trust access (1.11–1.13)
- Intern 2: lost device response (2.11–2.14)
- Intern 3: prediction model and self-healing (3.7, 3.10–3.12)

### Task checklist

The same tasks are in Plane, one work item each, already assigned.

**Intern 1**

- [ ] 1.1 Local stack + enrol a test laptop
- [ ] 1.2 MeshCentral health check and probe
- [ ] 1.3 Move MeshCentral to MongoDB
- [ ] 1.4 Custom domain
- [ ] 1.5 Nightly backups + restore guide
- [ ] 1.6 Employee consent before sessions
- [ ] 1.7 Viewing vs controlling notice
- [ ] 1.8 Remote access for IT Admins only
- [ ] 1.9 Emergency access with reason
- [ ] 1.10 Session audit report (CSV)
- [ ] 1.14 Prototype features check on Azure
- [ ] 1.15 Website blocking policy
- _Month 2:_ 1.11 Zero-trust design note, 1.12 Device trust policy engine, 1.13 Entra ID Conditional Access

**Intern 2**

- [ ] 2.1 API layout and patterns
- [ ] 2.2 PostgreSQL + migrations
- [ ] 2.3 Admin sign-in and roles
- [ ] 2.4 MeshCentral client
- [ ] 2.5 API audit log
- [ ] 2.6 Choose LLM
- [ ] 2.7 /assistant/ask endpoint
- [ ] 2.8 Assistant permission filter
- [ ] 2.9 Chat box in dashboard
- [ ] 2.10 Assistant question log
- [ ] Integration: assistant answers "which laptops are likely to have problems?" (with Intern 3, after 2.7 and 3.5)
- _Month 2:_ 2.11 Report lost + lock, 2.12 Sign out saved sessions, 2.13 Two-approver remote wipe, 2.14 Last-known network details

**Intern 3**

- [ ] 3.1 Metrics design note
- [ ] 3.2 Agent metrics collector
- [ ] 3.3 Metrics ingest + storage
- [ ] 3.4 Device health charts
- [ ] 3.5 Rule-based alerts
- [ ] 3.6 Anomaly detection
- [ ] 3.8 Plain-English alerts
- [ ] 3.9 Approved fix scripts
- _Month 2:_ 3.7 Prediction model, 3.10 Suggest and run a fix, 3.11 Verify the fix worked, 3.12 Automatic mode per action

## What everyone does

- Pick up only issues assigned to you. Move them through **Todo → In Progress → In Review → Done** in Plane. The maintainer moves a task to Done when its PR is merged.
- One branch and one PR per task. Open a draft PR early, then mark it ready when CI is green.
- Write tests for every API change. A PR without tests for new logic is sent back.
- Follow the [hard rules](../CLAUDE.md#hard-rules). Label any PR that touches employee laptops or data `privacy review`.
- Post a short update in the team channel every working day: what you finished, what's next, and anything blocking you.
- You **cannot** merge, push to `main`, deploy to Azure or change repo settings. That is the maintainer's job.

---

## Maintainer

**Access:** Admin on the repo, Contributor on Azure. The only person with Write access, so the only person who can merge, and the only one who deploys to Azure.

**Tasks**

1. Run `scripts/setup-github.ps1`, then the first `scripts/deploy.ps1`. See [azure.md](azure.md).
2. Add the three interns to the org as members, give each the **Triage** role on this repo (never Write or Admin), and fill in the table above.
3. Keep the Plane project up to date: every task below is a work item there, assigned and labelled.
4. Review every PR within one working day, then merge it (squash) or request changes.
5. Deploy merged work to Azure with `scripts/deploy.ps1`, at least once a week before the review.
6. Decide the open questions in [decisions.md](decisions.md) and record each answer.
7. Hold a 30-minute review each week: demo of what's merged, and next week's issues.

---

## Intern 1: Platform & Security

**Owns:** `meshcentral/`, `infra/`, and remote-access safety. Labels: `area: meshcentral`, `area: infra`.
**Access:** Triage on the repo (works from a fork), **Reader** on `rg-shepherd-prod` if the maintainer can arrange it (to see logs); otherwise logs come through the maintainer.

### Phase 1: Get the platform solid

| # | Task | Done when |
|---|---|---|
| 1.1 | Run the full stack locally with `docker compose`, enrol a test laptop, and write any missing steps into [CONTRIBUTING.md](../CONTRIBUTING.md) | A new person can follow the doc and see their laptop online |
| 1.2 | Add a health check to the MeshCentral container and a liveness probe in Bicep | A stuck MeshCentral restarts by itself on Azure |
| 1.3 | Move MeshCentral from NeDB to MongoDB (Azure Cosmos DB for MongoDB vCore) in Bicep, with the connection string kept in Key Vault | Azure runs on MongoDB and a restart loses nothing |
| 1.4 | Add a custom domain (e.g. `shepherd.oncloudswift.com`) with a managed certificate to the MeshCentral app | Agents connect on the custom domain |
| 1.5 | Turn on nightly MeshCentral backups to Azure Storage, and write a restore guide | A restore has been tested once on Azure |
| 1.14 | **Prototype features check (week 1):** install the agent on a test laptop from the Azure deployment and confirm every built-in feature works: device list and groups, health (antivirus, updates, firewall, Defender), signed-in user and idle time, 7-day power history, live screen and remote control, files (upload, download, rename, delete), terminal, hardware and network details, installed software and uninstall, pop-up messages, event log. Record the results in [features.md](features.md) | Every row in [features.md](features.md) is marked working on Azure, or has an issue opened for it |

### Phase 2: Safer remote access (proposal 5)

| # | Task | Done when |
|---|---|---|
| 1.6 | Set device-group consent so the employee gets a notification and must approve before desktop, terminal or file sessions | A remote session can't start without the employee clicking Allow |
| 1.7 | Show the employee whether IT is only **viewing** or also **controlling** the laptop | The on-screen notice changes when control starts |
| 1.8 | Limit remote access to an "IT Admins" group; everyone else can only view the device list | A non-admin account can't open a session |
| 1.9 | Emergency access: a separate group that skips consent but must enter a reason, recorded in the event log | Every emergency session in the log has a reason and a name |
| 1.10 | Audit report: export sessions (admin, device, start, end, duration, actions) as CSV, working with Intern 2's API | The maintainer can download last month's sessions |
| 1.15 | **Website blocking:** rebuild the prototype's `block_websites.ps1` in `meshcentral/scripts/` (block list for Chrome, Edge and Brave through browser policies; private browsing, guest mode and Brave Tor off), with the block list in a reviewed file and an unblock script | Pushed to a test laptop from the dashboard, `chrome://policy` shows the rules, and the unblock script removes them |

### Phase 3: Zero-trust access (proposal 4): month 2

| # | Task | Done when |
|---|---|---|
| 1.11 | Write a design note in `docs/` for checking device posture (firewall, antivirus, encryption, OS version) against a policy | The maintainer has approved the note |
| 1.12 | Policy engine in the API: a device is **trusted**, **at risk** or **blocked**, re-checked whenever its status changes | Turning the firewall off moves a test device to "at risk" within minutes |
| 1.13 | Connect to Entra ID (device compliance and Conditional Access) so a non-compliant laptop loses access to company apps | Proven on one test laptop and one test app |

---

## Intern 2: Backend & IT Assistant

**Owns:** `api/`: structure, the MeshCentral client, the assistant and lost devices. Label: `area: api`.
**Access:** Triage on the repo (works from a fork). No Azure access needed: debug on Azure through the maintainer.

### Phase 1: API foundations

| # | Task | Done when |
|---|---|---|
| 2.1 | Lay out the API: routers, services, settings and error handling, with a short guide in `api/README.md` | Interns 1 and 3 can add endpoints following the same pattern |
| 2.2 | Add a database (PostgreSQL, using SQLAlchemy and Alembic migrations) to Bicep and docker-compose | `alembic upgrade head` works locally and on Azure |
| 2.3 | Admin sign-in for the API (Entra ID single sign-on), with roles **viewer**, **IT admin** and **approver** | Each endpoint checks the caller's role, with tests |
| 2.4 | **MeshCentral client:** a Python module that signs in with a service account and lists devices, reads device details and events, and runs commands | Unit tests run against recorded responses; Intern 3 uses it too |
| 2.5 | Audit log in the API: every action through the API records who, what, which device and when | No endpoint changes anything without writing an audit row |

### Phase 2: Conversational IT assistant (proposal 1)

| # | Task | Done when |
|---|---|---|
| 2.6 | Choose and document the LLM (Azure OpenAI or Claude), and keep its keys in Key Vault | Recorded in [decisions.md](decisions.md) |
| 2.7 | `/assistant/ask` endpoint: the LLM turns a question into calls to safe **read-only** tools (search devices, filter by status, read history) | "Which laptops have had the firewall off for more than 3 days?" returns the right devices |
| 2.8 | Permission filter: answers include only devices the asking admin can see | A test proves a team-limited admin never sees other teams' devices |
| 2.9 | Chat box in the dashboard; each device in an answer links to its page | Usable by the maintainer on Azure |
| 2.10 | Log each question and answer (no employee personal data sent to the LLM beyond what's needed) | Reviewed by the maintainer with the `privacy review` label |

### Phase 3: Lost device response (proposal 6): month 2

| # | Task | Done when |
|---|---|---|
| 2.11 | "Report lost laptop" flow: marks the device lost, locks it and shows a "contact IT" message on screen | A test laptop locks within a minute of the report |
| 2.12 | Sign out saved sessions on a lost device | Verified on a test laptop |
| 2.13 | Remote wipe needing **two different approvers**; it runs the next time the laptop connects | One person alone can never trigger a wipe (test it) |
| 2.14 | Last-known network details, shown only when a policy flag allows it, and every lookup logged | The flag is off by default |

---

## Intern 3: Monitoring & AI

**Owns:** device metrics, predictions, anomaly detection and self-healing. Label: `area: api` plus `ml`.
**Access:** Triage on the repo (works from a fork). Uses Intern 2's MeshCentral client (task 2.4).

### Phase 1: Collect the data

| # | Task | Done when |
|---|---|---|
| 3.1 | Write a design note on which metrics to collect (CPU, RAM, disk, temperature, app crashes, top processes), how often, and how big that gets | Approved by the maintainer |
| 3.2 | Agent-side collector: a PowerShell script run through MeshCentral on a schedule that sends metrics to the API | A test laptop reports every 5 minutes |
| 3.3 | `/metrics` ingest endpoint and storage (PostgreSQL with TimescaleDB, or Azure Data Explorer), with retention of old data | 30 days of data from a test laptop are queryable |
| 3.4 | Device health page: charts for CPU, RAM and disk over the last 7 days | Visible on Azure |

### Phase 2: Predict and detect (proposals 2.1, 2.2)

| # | Task | Done when |
|---|---|---|
| 3.5 | Rule-based alerts first (e.g. RAM above 90% for 1 hour, disk under 10% free) as a baseline | Alerts appear for a test laptop under load |
| 3.6 | Anomaly detection: learn each device's normal range and flag departures (unusual CPU, unknown app, network spike) | An unknown program on a test laptop raises an alert |
| 3.7 | _(month 2)_ Prediction model: a performance-trouble risk score from trends, with a notebook showing how accurate it is | The model beats the rule baseline on recorded data |
| 3.8 | Alert messages in plain English ("RAM rising for 3 days, likely slowdown") with the reason shown | The maintainer agrees the alerts are useful, not noise |

### Phase 3: Self-healing (proposal 2.3): month 2

| # | Task | Done when |
|---|---|---|
| 3.9 | **Approved actions list:** a reviewed set of safe fix scripts (clear temp files, restart a stuck service, restart the Defender scan, ...) | Each script is reviewed and has a test |
| 3.10 | Suggest a fix for each alert; an IT admin clicks to run it | Running a fix goes through the MeshCentral client and is logged |
| 3.11 | Check the result: re-read metrics after the fix and mark it **fixed** or **not fixed** | Shown on the alert |
| 3.12 | Automatic mode for chosen actions only, with an on/off switch for each action | Off by default; every automatic run is logged with before and after state |

---

## How the three areas connect

```
Intern 3 metrics ──> API (Intern 2) ──> MeshCentral (Intern 1) ──> laptops
        │                 │
        └── alerts ───────┴── assistant can answer "which laptops are at risk?"
```

- Intern 2's **task 2.4 (MeshCentral client)** blocks Interns 1 and 3, so do it first.
- Intern 1's **task 1.3 (MongoDB)** and Intern 2's **task 2.2 (database)** both change Bicep. Agree who goes first.
- Integration point: once 2.7 and 3.5 are done, the assistant should answer "which laptops are likely to have problems?"
