# Activity contract

What the Windows app sends to the API. **Draft:** Monisha, Anirudh and Varshitha agree on it in week 1. After that, change this page first, then the code.

## Request

`POST /v1/activity`, signed in with the laptop's own key, about once a minute. The same example is in [samples/activity.json](samples/activity.json), which both sides' tests use.

```json
{
  "spans": [
    {
      "id": "5f0c6a52-6d0e-4c0b-9a53-1f6f2f1b7c11",
      "started_at": "2027-01-18T04:00:00Z",
      "ended_at": "2027-01-18T04:06:30Z",
      "state": "active",
      "app": "excel.exe"
    }
  ],
  "events": [
    {
      "id": "b1c5a4de-2f43-4c55-8a55-0d2f5f0c9e42",
      "at": "2027-01-18T07:30:00Z",
      "type": "break_start",
      "reason": "lunch"
    }
  ]
}
```

| Field | Values |
|---|---|
| `state` | `active`, `idle`, `locked` |
| `app` | Program file name only, and only when `active`. No path and no window title |
| `type` | `shift_start`, `shift_end`, `break_start`, `break_end` |
| `reason` | Only for `break_start`: `lunch`, `personal`, `internet`, `system`, `meeting`, `other` |

## Response

```json
{
  "accepted": 2,
  "duplicates": 0,
  "refused": 0,
  "settings": { "idle_after_seconds": 300, "shift_end": "2027-01-18T13:30:00Z" }
}
```

## Rules

- The app makes each `id`. The API stores an ID once, however often it is sent.
- Times are UTC. A span never covers two states or two apps.
- `shift_start` and `shift_end` are sent straight away, not once a minute.
- The API refuses anything outside a started shift, during a break, without consent, more than 7 days old or in the future.
- Refused items are deleted from the laptop. They are not sent again.
