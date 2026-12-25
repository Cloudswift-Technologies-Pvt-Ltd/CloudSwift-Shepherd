# Windows app

Not started. Owner: Monisha. First task: **A1** in [docs/roles.md](../docs/roles.md).

A C#/.NET tray app that starts and ends shifts, measures activity and sends it to the API. What it sends is in the [activity contract](../docs/activity-contract.md), and what it must never do is in the [hard rules](../CLAUDE.md#hard-rules).

For A1, add the app, a test project and a CI job called `Agent build`. Keep time calculations separate from Windows calls, so they can be tested.
