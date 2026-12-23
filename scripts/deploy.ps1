<#
.SYNOPSIS
  Deploy what's on GitHub main to Azure.

.DESCRIPTION
  1. Creates or updates the Azure resources (infra/main.bicep).
  2. Points both apps at the images that the "Publish images" workflow built from main.

  Runs from your laptop with your own az login. Contributor on the resource
  group is enough: nothing here assigns roles.
  Safe to run again: unchanged images don't restart anything.

.EXAMPLE
  .\scripts\deploy.ps1
  .\scripts\deploy.ps1 -InfraOnly
#>
param(
  [string]$SubscriptionId = "4b9e6f5b-d088-45a4-83de-8ce9c18dee80",
  [string]$ResourceGroup = "rg-shepherd-prod",
  [string]$Location = "centralindia",
  [string]$Owner = "cloudswift-technologies-pvt-ltd",
  # Only create or update Azure resources; don't change images.
  [switch]$InfraOnly
)

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

function Invoke-Az {
  $out = & az @args
  if ($LASTEXITCODE -ne 0) { throw "az $($args -join ' ') failed" }
  return $out
}

Write-Host "Using subscription $SubscriptionId, resource group $ResourceGroup"
Invoke-Az account set --subscription $SubscriptionId | Out-Null
Invoke-Az group create -n $ResourceGroup -l $Location --tags app=cloudswift-shepherd -o none

# Images built from GitHub main, tagged with the git tree hash of each folder.
git fetch --quiet origin main
if ($LASTEXITCODE -ne 0) { throw "git fetch failed" }
$apiImage  = "ghcr.io/$Owner/shepherd-api:$(git rev-parse origin/main:api)"
$meshImage = "ghcr.io/$Owner/shepherd-meshcentral:$(git rev-parse origin/main:meshcentral)"

if (-not $InfraOnly) {
  foreach ($image in @($apiImage, $meshImage)) {
    docker manifest inspect $image *> $null
    if ($LASTEXITCODE -ne 0) {
      throw "Image $image isn't published yet. Wait for the 'Publish images' workflow on main to finish, then run this again."
    }
  }
}

# With -InfraOnly, keep whatever is running now so nothing rolls back.
function Get-CurrentImage([string]$App) {
  $img = az containerapp show -n $App -g $ResourceGroup --query "properties.template.containers[0].image" -o tsv 2>$null
  if ($LASTEXITCODE -ne 0 -or $img -like "*k8se/quickstart*") { return "" }
  return $img
}
if ($InfraOnly) {
  $apiImage  = Get-CurrentImage "shepherd-api-prod"
  $meshImage = Get-CurrentImage "shepherd-mesh-prod"
}

Write-Host "Deploying"
Write-Host "  API:         $(if ($apiImage) { $apiImage } else { '(placeholder)' })"
Write-Host "  MeshCentral: $(if ($meshImage) { $meshImage } else { '(placeholder)' })"

$outputs = Invoke-Az deployment group create `
  --name "shepherd-$(Get-Date -Format yyyyMMdd-HHmmss)" `
  -g $ResourceGroup `
  -f infra/main.bicep `
  -p infra/main.bicepparam `
  -p apiImage=$apiImage meshImage=$meshImage `
  --query properties.outputs -o json | ConvertFrom-Json

$apiUrl = $outputs.apiUrl.value
$meshUrl = $outputs.meshUrl.value

if ($apiImage) {
  Write-Host "Checking the API responds"
  $ok = $false
  for ($i = 0; $i -lt 12 -and -not $ok; $i++) {
    try { Invoke-RestMethod "$apiUrl/healthz" -TimeoutSec 10 | Out-Null; $ok = $true } catch { Start-Sleep 10 }
  }
  if (-not $ok) { Write-Warning "API didn't answer at $apiUrl/healthz. Check the logs in the Azure portal." }
}

Write-Host ""
Write-Host "Done."
Write-Host "  API:         $apiUrl"
Write-Host "  MeshCentral: $meshUrl"
Write-Host "First deploy? Open MeshCentral now and create the admin account: the first account becomes admin."
