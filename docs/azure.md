# Azure and deployment

## What runs where

Each environment has its own resource group, with the same resources in both:

| Resource | Name | Purpose |
|---|---|---|
| Container Apps environment | `cae-shepherd-<stg/prod>` | Runs both apps |
| Container App | `shepherd-api-<stg/prod>` | Shepherd API, port 8000, scales 0–3 (staging) or 1–3 (production) |
| Container App | `shepherd-mesh-<stg/prod>` | MeshCentral, port 8080, always exactly 1 replica |
| Container registry | `crshepherd<env><hash>` | Images, pushed by CI |
| Storage account | `stshepherd<env><hash>` | Azure Files shares `mesh-data` and `mesh-files` |
| Managed identity | `id-shepherd-<stg/prod>` | Lets the apps pull images, with no passwords |
| Log Analytics | `log-shepherd-<env>-<hash>` | App logs, kept 30 days |

| Environment | Resource group |
|---|---|
| staging | `rg-shepherd-stg` |
| production | `rg-shepherd-prod` |

The default region is Central India.

## One-time setup (a maintainer, once)

1. Create the GitHub repo and push `main`.
2. Configure GitHub: merge settings, environments and labels. On the free plan, merging is limited by access instead of branch protection: contributors get **Triage** and work from forks, so only the maintainer (Write) can merge.

   ```powershell
   gh auth login
   .\scripts\setup-github.ps1
   ```

3. Configure Azure: resource groups, GitHub's sign-in (OIDC), roles, and GitHub variables. Run `az login` first, as someone who can create app registrations and assign roles.

   ```powershell
   az login
   .\scripts\setup-azure.ps1 -SubscriptionId <subscription-id>
   ```

4. In GitHub > Actions, run **Infra** for staging. This creates the resources, with placeholder images.
5. Run **Deploy** for staging. This builds and rolls out the real images.
6. Open MeshCentral at the `meshUrl` shown in the Infra run summary and create the admin account **straight away**: the first account created becomes the admin.
7. Repeat steps 4–6 for production when ready.

## Day to day

| You do | What happens |
|---|---|
| Open or update a PR | CI runs. Nothing deploys |
| Merge a PR that changes `api/` or `meshcentral/` | Deploy runs to staging. Only the changed services are rebuilt and restarted |
| Merge a PR that changes `infra/` | Infra runs on staging |
| Publish a release `v*` (maintainer only) | Deploy to production |
| Run Infra manually for production (maintainer only) | Updates production resources |

## GitHub variables

Set by `setup-azure.ps1`. None of these are secrets.

| Level | Variable |
|---|---|
| Repository | `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` |
| `staging` and `production` environments | `AZURE_CLIENT_ID`, `AZURE_RESOURCE_GROUP` |

## Known limits before a pilot

- **MeshCentral on Azure Files.** MeshCentral's built-in database (NeDB) works on Azure Files, but file locking over SMB can be fragile. Before the pilot, move MeshCentral to MongoDB (Azure Cosmos DB for MongoDB, vCore) using `"mongoDb"` in the config.
- **Hostname.** Agents are built with the hostname they connect to. The default `*.azurecontainerapps.io` name changes if the Container Apps environment is ever recreated, which would cut every agent off. Add a custom domain, such as `shepherd.oncloudswift.com`, **before** installing agents on real laptops.
- **Config changes.** The MeshCentral config is written once onto the volume. To change it in an existing environment, edit `config.json` in the `mesh-data` file share and restart the app.
