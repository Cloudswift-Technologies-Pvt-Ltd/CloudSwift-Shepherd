<#
.SYNOPSIS
  One-time Azure setup so GitHub Actions can deploy Shepherd without stored passwords.

.DESCRIPTION
  For each environment (staging, production) this creates:
    - a resource group
    - an Entra app that GitHub signs in as, trusted only for that GitHub environment (OIDC)
    - roles for that app on its own resource group only
  Then it writes the IDs to GitHub as variables (not secrets: none of them are secret).

  Needs: az login as someone who can create app registrations and assign roles
  (Owner or User Access Administrator on the subscription), and gh auth login.
  Safe to run again.

.EXAMPLE
  .\scripts\setup-azure.ps1 -SubscriptionId 00000000-0000-0000-0000-000000000000
#>
param(
  [Parameter(Mandatory = $true)][string]$SubscriptionId,
  [string]$Location = "centralindia",
  [string]$Repo = "Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd"
)

$ErrorActionPreference = "Stop"

function Invoke-Az {
  $out = & az @args
  if ($LASTEXITCODE -ne 0) { throw "az $($args -join ' ') failed" }
  return $out
}

Invoke-Az account set --subscription $SubscriptionId | Out-Null
$tenantId = Invoke-Az account show --query tenantId -o tsv

$environments = @{
  staging    = "rg-shepherd-stg"
  production = "rg-shepherd-prod"
}

foreach ($envName in $environments.Keys) {
  $rg = $environments[$envName]
  $appName = "github-cloudswift-shepherd-$envName"
  Write-Host "== $envName"

  Write-Host "Resource group $rg"
  Invoke-Az group create -n $rg -l $Location --tags app=cloudswift-shepherd environment=$envName -o none
  $rgId = Invoke-Az group show -n $rg --query id -o tsv

  Write-Host "Entra app $appName"
  $appId = Invoke-Az ad app list --display-name $appName --query "[0].appId" -o tsv
  if (-not $appId) {
    $appId = Invoke-Az ad app create --display-name $appName --query appId -o tsv
  }
  $spId = Invoke-Az ad sp list --filter "appId eq '$appId'" --query "[0].id" -o tsv
  if (-not $spId) {
    $spId = Invoke-Az ad sp create --id $appId --query id -o tsv
  }

  Write-Host "Trust GitHub environment '$envName' only"
  $credName = "github-env-$envName"
  $existing = Invoke-Az ad app federated-credential list --id $appId --query "[?name=='$credName'].name" -o tsv
  if (-not $existing) {
    $cred = @{
      name      = $credName
      issuer    = "https://token.actions.githubusercontent.com"
      subject   = "repo:${Repo}:environment:$envName"
      audiences = @("api://AzureADTokenExchange")
    } | ConvertTo-Json -Compress
    $tmp = New-TemporaryFile
    Set-Content -Path $tmp -Value $cred -Encoding ascii
    Invoke-Az ad app federated-credential create --id $appId --parameters "@$tmp" -o none
    Remove-Item $tmp
  }

  # Contributor: create and update resources in this group.
  # RBAC Administrator: Bicep grants the apps' identity AcrPull on the registry.
  foreach ($role in @("Contributor", "Role Based Access Control Administrator")) {
    Write-Host "Role: $role on $rg"
    $has = Invoke-Az role assignment list --assignee $spId --scope $rgId --role $role --query "[0].id" -o tsv
    if (-not $has) {
      Invoke-Az role assignment create --assignee-object-id $spId --assignee-principal-type ServicePrincipal --role $role --scope $rgId -o none
    }
  }

  Write-Host "GitHub variables for environment '$envName'"
  gh api -X PUT "repos/$Repo/environments/$envName" --silent
  gh variable set AZURE_CLIENT_ID --env $envName --body $appId --repo $Repo
  gh variable set AZURE_RESOURCE_GROUP --env $envName --body $rg --repo $Repo
}

Write-Host "GitHub repo variables"
gh variable set AZURE_TENANT_ID --body $tenantId --repo $Repo
gh variable set AZURE_SUBSCRIPTION_ID --body $SubscriptionId --repo $Repo

Write-Host ""
Write-Host "Done. Next, in GitHub > Actions:"
Write-Host "  1. Run 'Infra' (staging) to create the Azure resources"
Write-Host "  2. Run 'Deploy' (staging) to build and roll out the apps"
