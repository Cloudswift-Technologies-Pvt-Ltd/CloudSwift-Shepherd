<#
.SYNOPSIS
  One-time GitHub settings for CloudSwift Shepherd: merge rules, protected main,
  the staging and production environments, and labels.

.DESCRIPTION
  Needs the GitHub CLI signed in as an org owner or repo admin (gh auth login).
  Safe to run again: every call sets the final state.
  Branch protection on a private repo needs GitHub Team or higher for the org.

.EXAMPLE
  .\scripts\setup-github.ps1
  .\scripts\setup-github.ps1 -ProductionReviewers alice,bob
#>
param(
  [string]$Repo = "Cloudswift-Technologies-Pvt-Ltd/CloudSwift-Shepherd",
  # GitHub usernames who can approve production deploys. Defaults to you.
  [string[]]$ProductionReviewers = @(),
  # GitHub usernames allowed to merge pull requests into main. Defaults to you only.
  [string[]]$Mergers = @()
)

$ErrorActionPreference = "Stop"

$me = gh api user --jq .login
if ($Mergers.Count -eq 0) { $Mergers = @($me) }
if ($ProductionReviewers.Count -eq 0) { $ProductionReviewers = @($me) }

function Invoke-GhJson([string]$Method, [string]$Path, $Body) {
  # Write to a file: Windows PowerShell 5.1 re-encodes text piped to native programs.
  $json = $Body | ConvertTo-Json -Depth 10 -Compress
  $tmp = [System.IO.Path]::GetTempFileName()
  try {
    [System.IO.File]::WriteAllText($tmp, $json, (New-Object System.Text.UTF8Encoding $false))
    gh api -X $Method $Path --input $tmp | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "gh api $Method $Path failed" }
  } finally {
    Remove-Item $tmp -ErrorAction SilentlyContinue
  }
}

Write-Host "Repo settings: squash merges only, delete branches after merge"
Invoke-GhJson PATCH "repos/$Repo" @{
  allow_squash_merge     = $true
  allow_merge_commit     = $false
  allow_rebase_merge     = $false
  delete_branch_on_merge = $true
  # Off, so nobody can queue a merge to happen on its own once checks pass.
  allow_auto_merge       = $false
  squash_merge_commit_title = "PR_TITLE"
}

Write-Host "Protecting main: PRs, 1 approval, code owners, CI must pass; only $($Mergers -join ', ') can merge"
try {
  Invoke-GhJson PUT "repos/$Repo/branches/main/protection" @{
    required_status_checks = @{
      strict   = $true
      contexts = @("API (lint + test)", "Docker build (api)", "Docker build (meshcentral)", "Bicep build")
    }
    enforce_admins = $false
    required_pull_request_reviews = @{
      required_approving_review_count = 1
      require_code_owner_reviews      = $true
      dismiss_stale_reviews           = $true
    }
    # Merging a PR is a push to main, so this list is exactly who can merge.
    restrictions                     = @{ users = @($Mergers); teams = @(); apps = @() }
    required_linear_history          = $true
    allow_force_pushes               = $false
    allow_deletions                  = $false
    required_conversation_resolution = $true
  }
} catch {
  Write-Warning "Could not protect main. Push main first, and check the org plan allows protection on private repos. $_"
}

Write-Host "Environment: staging (deploys from main only)"
Invoke-GhJson PUT "repos/$Repo/environments/staging" @{
  deployment_branch_policy = @{ protected_branches = $false; custom_branch_policies = $true }
}
try { Invoke-GhJson POST "repos/$Repo/environments/staging/deployment-branch-policies" @{ name = "main"; type = "branch" } } catch { }

Write-Host "Environment: production (needs approval; deploys from main or v* release tags)"
$reviewers = foreach ($login in $ProductionReviewers) {
  @{ type = "User"; id = [int](gh api "users/$login" --jq .id) }
}
try {
  Invoke-GhJson PUT "repos/$Repo/environments/production" @{
    reviewers                = @($reviewers)
    prevent_self_review      = $false
    deployment_branch_policy = @{ protected_branches = $false; custom_branch_policies = $true }
  }
} catch {
  Write-Warning "Required reviewers need GitHub Team on private repos. Creating production without them: only people with Write access can start a production deploy."
  Invoke-GhJson PUT "repos/$Repo/environments/production" @{
    deployment_branch_policy = @{ protected_branches = $false; custom_branch_policies = $true }
  }
}
foreach ($policy in @(@{ name = "main"; type = "branch" }, @{ name = "v*"; type = "tag" })) {
  try { Invoke-GhJson POST "repos/$Repo/environments/production/deployment-branch-policies" $policy } catch { }
}

Write-Host "Forks: contributors (Triage role) work from private forks"
$org = $Repo.Split("/")[0]
try { Invoke-GhJson PATCH "orgs/$org" @{ members_can_fork_private_repositories = $true } } catch { Write-Warning "Could not allow private forks for the org. An org owner must turn this on. $_" }
Invoke-GhJson PATCH "repos/$Repo" @{ allow_forking = $true }

Write-Host "CI on fork pull requests (no secrets, read-only token)"
$forkCi = @{
  run_workflows_from_fork_pull_requests = $true
  send_write_tokens_to_workflows        = $false
  send_secrets_and_variables            = $false
  require_approval_for_fork_pr_workflows = $false
}
try {
  Invoke-GhJson PUT "orgs/$org/actions/permissions/fork-pr-workflows-private-repos" $forkCi
  Invoke-GhJson PUT "repos/$Repo/actions/permissions/fork-pr-workflows-private-repos" $forkCi
} catch {
  Write-Warning "Could not enable CI for fork PRs. Run 'gh auth refresh -h github.com -s admin:org' as an org owner and re-run, or turn on 'Run workflows from fork pull requests' under org Settings > Actions > General. $_"
}

Write-Host "Labels"
$labels = @{
  "area: api"         = "1d76db"
  "area: meshcentral" = "5319e7"
  "area: infra"       = "0e8a16"
  "privacy review"    = "d93f0b"
}
foreach ($name in $labels.Keys) {
  gh label create $name --color $labels[$name] --repo $Repo --force | Out-Null
}

Write-Host "Done. Next: .\scripts\setup-azure.ps1"
