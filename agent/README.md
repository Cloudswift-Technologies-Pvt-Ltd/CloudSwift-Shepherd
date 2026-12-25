# Windows app

Owner: Monisha. Today it only shows a tray icon that says "Not monitoring". It records nothing.

```powershell
dotnet run --project Shepherd.App
dotnet test Shepherd.slnx
```

- `Shepherd.App/` holds the windows and anything that calls Windows itself.
- `Shepherd.Core/` holds the rules and calculations, with no Windows calls, so they can be tested.

What it sends is in the [activity contract](../docs/activity-contract.md). What it must never do is in the [hard rules](../CLAUDE.md#hard-rules).
