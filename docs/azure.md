# Azure and deployment

```
dev -> main -> GitHub builds the image -> ghcr.io (public) -> maintainer runs deploy.ps1 -> Azure
```

## What the template creates

Resource group `rg-shepherd-prod`, region Central India.

| Resource | Name |
|---|---|
| Container Apps environment | `cae-shepherd-prod` |
| API | `shepherd-api-prod` (0 to 3 replicas) |
| Logs, kept 30 days | `log-shepherd-prod-<hash>` |

The database and dashboard are added by tasks A10 and D1 in [roles.md](roles.md).

## Deploying (maintainer)

1. Merge `dev` into `main` and wait for **Publish images** to go green.
2. Run:

   ```powershell
   az login
   git switch main
   git pull
   .\scripts\deploy.ps1
   ```

For a change to `infra/` only, use `.\scripts\deploy.ps1 -InfraOnly`. It keeps the running image.

## Left over from the old plan

The template no longer includes MeshCentral, but deploying doesn't delete it. `shepherd-mesh-prod` and its storage account (`stshepherdprod<hash>`) keep running and costing money until the maintainer removes them.
