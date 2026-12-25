# Windows app

Owner: Monisha. TypeScript with [Electron](https://www.electronjs.org/docs/latest/). Today it only shows a tray icon that says "Not monitoring". It records nothing.

```powershell
npm install
npm start
npm test
npm run check
```

- `src/app/` holds the tray icon, windows and anything that uses Electron or Windows.
- `src/core/` holds the rules and calculations. Don't import Electron there, so they can be tested.

Electron already provides much of what the app needs:

| Need | Use |
|---|---|
| Idle time | `powerMonitor.getSystemIdleTime()` |
| Lock, unlock, sleep and wake | `powerMonitor` events |
| Encrypting data on the laptop | `safeStorage` |
| App in use | Not built in. Needs a small package, agreed with the maintainer first |

What it sends is in the [activity contract](../docs/activity-contract.md). What it must never do is in the [hard rules](../CLAUDE.md#hard-rules).
