# Azure and deployment

There is one environment, deployed from `main`.

```
merge to main ──> GitHub builds images ──> ghcr.io (public) ──> maintainer runs deploy.ps1 ──> Azure
```

- GitHub never signs in to Azure, so there are no Azure credentials in GitHub and no role assignments.
- The repo is public, so its images on ghcr.io are public, and Azure pulls them without a password.
- Deploying needs only **Contributor** on the resource group.

## What runs where

Resource group `rg-shepherd-prod`, subscription "Microsoft Azure Sponsorship", region Central India.

| Resource | Name | Purpose |
|---|---|---|
| Container Apps environment | `cae-shepherd-prod` | Runs both apps |
| Container App | `shepherd-api-prod` | Shepherd API, port 8000, scales 0–3 |
| Container App | `shepherd-mesh-prod` | MeshCentral, port 8080, always exactly 1 replica |
| Storage account | `stshepherdprod<hash>` | Azure Files shares `mesh-data` and `mesh-files` |
| Log Analytics | `log-shepherd-prod-<hash>` | App logs, kept 30 days |

Images:

| Image | Built from |
|---|---|
| `ghcr.io/cloudswift-technologies-pvt-ltd/shepherd-api` | `api/` |
| `ghcr.io/cloudswift-technologies-pvt-ltd/shepherd-meshcentral` | `meshcentral/` |

Each image is tagged with the git tree hash of its folder, plus `latest`.

## Deploying (maintainer)

1. Merge PRs to `main`. The **Publish images** workflow builds and publishes the images. Wait for it to go green in the Actions tab.
2. From the repo folder on your laptop:

   ```powershell
   az login
   git pull
   .\scripts\deploy.ps1
   ```

   This creates or updates the Azure resources and points both apps at the images built from `main`. A service whose code didn't change keeps its tag and doesn't restart.
3. **First deploy only:** open the MeshCentral URL the script prints and create the admin account straight away. The first account created becomes the admin.

To change only Azure resources (an `infra/` change) without touching the running images:

```powershell
.\scripts\deploy.ps1 -InfraOnly
```

## Day to day

| You do | What happens |
|---|---|
| Open or update a PR | CI runs. Nothing is published or deployed |
| Merge a PR that changes `api/` or `meshcentral/` | Images are published to ghcr.io. Azure is unchanged until you run `deploy.ps1` |
| Merge a PR that changes `infra/` | Nothing automatic. Run `deploy.ps1 -InfraOnly` |

## Making deploys automatic later

To deploy automatically on every merge, GitHub needs its own Azure identity with a role on the resource group. Granting a role needs an Owner (or Role Based Access Control Administrator) on the subscription. Once that's available, add a workflow step that signs in with OIDC and runs the same commands as `deploy.ps1`.

## Known limits before a pilot

- **MeshCentral on Azure Files.** MeshCentral's built-in database (NeDB) works on Azure Files, but file locking over SMB can be fragile. Before the pilot, move it to MongoDB (Azure Cosmos DB for MongoDB vCore) using `"mongoDb"` in the config.
- **Hostname.** Agents are built with the hostname they connect to. The default `*.azurecontainerapps.io` name changes if the Container Apps environment is ever recreated, which would cut every agent off. Add a custom domain, such as `shepherd.oncloudswift.com`, **before** installing agents on real laptops.
- **Config changes.** The MeshCentral config is written once onto the volume. To change it later, edit `config.json` in the `mesh-data` file share and restart the app.
