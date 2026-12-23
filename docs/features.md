# Feature list

Everything Shepherd does or will do, who owns it, and where it stands. Update the **Status** column in the same PR that changes a feature.

Status: ✅ working on Azure · 🟡 working locally only · ⬜ not started · 🔵 in progress

## Built in: from the prototype (MeshCentral)

These already exist. Nothing needs coding. Intern 1 checks each one on Azure in task 1.14.

| # | Feature | What an admin can see or do | Status on Azure | Checked by |
|---|---|---|---|---|
| P1 | Device list | Every laptop, online or offline, grouped by team or location | ⬜ | Intern 1 (1.14) |
| P2 | Health | Antivirus, Windows Update and firewall status, Defender details | ⬜ | Intern 1 (1.14) |
| P3 | Who's using it | The signed-in Windows user and idle time | ⬜ | Intern 1 (1.14) |
| P4 | Power history | When the laptop was on or off over the last 7 days | ⬜ | Intern 1 (1.14) |
| P5 | Live screen | See the screen in real time, and take over mouse and keyboard | ⬜ | Intern 1 (1.14) |
| P6 | Files | Browse, upload, download, rename and delete files | ⬜ | Intern 1 (1.14) |
| P7 | Terminal | Run commands, e.g. list the apps using the most CPU | ⬜ | Intern 1 (1.14) |
| P8 | Hardware and network | Windows version, last restart, IP and MAC addresses, adapters | ⬜ | Intern 1 (1.14) |
| P9 | Installed software | Searchable list, with remote uninstall | ⬜ | Intern 1 (1.14) |
| P10 | Message employees | Pop-up message on the laptop, with how long it stays on screen | ⬜ | Intern 1 (1.14) |
| P11 | Event log | Every admin action and session, with time and name | ⬜ | Intern 1 (1.14) |
| P12 | Website blocking | Block sites in Chrome, Edge and Brave; private browsing, guest mode and Tor off | ⬜ script not in repo yet | Intern 1 (1.15) |

## Safety and control: making the built-in features safe for employees

| Feature | Task | Owner | Status |
|---|---|---|---|
| Employee must allow remote sessions | 1.6 | Intern 1 | ⬜ |
| Notice shows viewing vs controlling | 1.7 | Intern 1 | ⬜ |
| Only IT Admins can open sessions | 1.8 | Intern 1 | ⬜ |
| Emergency access with a written reason | 1.9 | Intern 1 | ⬜ |
| Session audit report (CSV) | 1.10 | Intern 1 | ⬜ |
| Admin sign-in with roles (viewer, IT admin, approver) | 2.3 | Intern 2 | ⬜ |
| Audit log of every API action | 2.5 | Intern 2 | ⬜ |

## Platform

| Feature | Task | Owner | Status |
|---|---|---|---|
| Runs on Azure from `main` | - | Maintainer | ⬜ |
| MeshCentral health check | 1.2 | Intern 1 | ⬜ |
| MongoDB instead of files | 1.3 | Intern 1 | ⬜ |
| Custom domain | 1.4 | Intern 1 | ⬜ |
| Nightly backups | 1.5 | Intern 1 | ⬜ |
| API layout, database | 2.1, 2.2 | Intern 2 | ⬜ |
| MeshCentral client for the API | 2.4 | Intern 2 | ⬜ |

## New features: from the enhancement proposal

| Proposal | Feature | Tasks | Owner | Month | Status |
|---|---|---|---|---|---|
| 1 | IT assistant: ask questions in plain English | 2.6–2.10 | Intern 2 | 1 | ⬜ |
| 2.1 | Device metrics and health charts | 3.1–3.4 | Intern 3 | 1 | ⬜ |
| 2.1 | Alerts (rules, then plain English) | 3.5, 3.8 | Intern 3 | 1 | ⬜ |
| 2.2 | Anomaly detection | 3.6 | Intern 3 | 1 | ⬜ |
| 2.1 | Prediction model | 3.7 | Intern 3 | 2 | ⬜ |
| 2.3 | Self-healing: approved fixes, suggest, verify, automatic mode | 3.9–3.12 | Intern 3 | 1–2 | ⬜ |
| 4 | Zero-trust device access | 1.11–1.13 | Intern 1 | 2 | ⬜ |
| 5 | Safer remote access and audit logs | 1.6–1.10 | Intern 1 | 1 | ⬜ |
| 6 | Lost device: lock, sign out, two-approver wipe, last location | 2.11–2.14 | Intern 2 | 2 | ⬜ |
| 3 | Work summaries | - | CloudPulse | - | Not in this repo |

## Never built

Keystroke recording · webcam or microphone · routine screenshots · hidden tracking of browsing or chats. See [CLAUDE.md](../CLAUDE.md#hard-rules).
