# Architecture

## Parts

| Part | Tech | Owns |
|---|---|---|
| Agent | MeshCentral agent (Windows service) | Connection from each laptop; screen, terminal, files, inventory, health |
| MeshCentral | Node.js, container | Device list, groups, users, remote sessions, event log, the IT dashboard |
| Shepherd API | FastAPI, container | New features. It talks to MeshCentral and never to laptops directly |

The prototype proved the MeshCentral part. Shepherd's own value is in the API.

## Where each proposal goes

| # | Proposal | Mostly in | Notes |
|---|---|---|---|
| 1 | Conversational IT assistant | API | Answers from MeshCentral device data, filtered to what the asking admin can see |
| 2.1 | Predictive health | API + agent data | Needs CPU, RAM, disk and crash history over time. MeshCentral doesn't keep this today |
| 2.2 | Anomaly detection | API | Builds a normal baseline for each device and alerts on departures from it |
| 2.3 | Self-healing | API → MeshCentral | Runs only approved scripts through MeshCentral's run-command and logs each one |
| 3 | Work summaries | **CloudPulse** | Not in this repo |
| 4 | Zero-trust access | API + identity provider | Posture from MeshCentral; enforcement through Entra ID Conditional Access or similar |
| 5 | Safer remote access | MeshCentral settings + API | User consent and notification are MeshCentral device-group settings; the API adds reporting |
| 6 | Lost device | API → MeshCentral | Lock and wipe through agent commands; a wipe needs two approvals stored in the API |

## Talking to MeshCentral

MeshCentral has a WebSocket control API (`/control.ashx`) and a login-token mechanism (`allowLoginToken` is on in the config). The API should use a dedicated MeshCentral service account with only the rights it needs, never a person's account.
