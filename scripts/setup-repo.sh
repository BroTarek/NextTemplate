#!/usr/bin/env bash
# One-time GitHub repo settings that can't live in workflow files.
# Run it yourself when you're ready:  bash scripts/setup-repo.sh [owner/repo] [branch]
# Requires: gh CLI logged in with admin rights on the repo.
#
# It sets up:
#   1. A branch ruleset on the default branch: PRs required, required status checks,
#      code-owner review, merge queue, no force pushes / deletions.
#   2. GitHub Environments: staging (no gate) and production (you as required reviewer).
#   3. Secret scanning + push protection, Dependabot alerts and security updates.
set -euo pipefail

REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
BRANCH="${2:-$(gh repo view "$REPO" --json defaultBranchRef -q .defaultBranchRef.name)}"
ME_ID="$(gh api user --jq .id)"

echo "Repo: $REPO  Branch: $BRANCH"

# Job names as GitHub shows them. Jobs called through a reusable workflow are
# "<caller job name> / <called job name>". Adjust after the first CI run if needed.
REQUIRED_CHECKS=(
  "Quality (Node 22) / Lint"
  "Quality (Node 22) / Format"
  "Quality (Node 22) / Typecheck"
  "Quality (Node 22) / Unit and component tests"
  "Quality (Node 20) / Unit and component tests"
  "Production build"
  "Merge E2E reports"
  "CodeQL (JavaScript/TypeScript)"
  "Dependency review"
  "Leaked secrets (gitleaks)"
)

checks_json=$(printf '%s\n' "${REQUIRED_CHECKS[@]}" | jq -R '{context: .}' | jq -s .)

echo "→ Creating branch ruleset"
gh api -X POST "repos/$REPO/rulesets" --input - <<JSON
{
  "name": "Protect $BRANCH",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["refs/heads/$BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": $checks_json } },
    { "type": "merge_queue", "parameters": {
        "check_response_timeout_minutes": 60,
        "grouping_strategy": "ALLGREEN",
        "max_entries_to_build": 5,
        "max_entries_to_merge": 5,
        "merge_method": "SQUASH",
        "min_entries_to_merge": 1,
        "min_entries_to_merge_wait_minutes": 5 } }
  ]
}
JSON

echo "→ Creating environments"
gh api -X PUT "repos/$REPO/environments/staging" >/dev/null
gh api -X PUT "repos/$REPO/environments/production" --input - >/dev/null <<JSON
{
  "wait_timer": 0,
  "reviewers": [{ "type": "User", "id": $ME_ID }],
  "deployment_branch_policy": { "protected_branches": true, "custom_branch_policies": false }
}
JSON

echo "→ Enabling secret scanning, push protection and Dependabot"
gh api -X PATCH "repos/$REPO" --input - >/dev/null <<'JSON'
{ "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" } } }
JSON
gh api -X PUT "repos/$REPO/vulnerability-alerts" >/dev/null
gh api -X PUT "repos/$REPO/automated-security-fixes" >/dev/null

echo "Done. Review the settings in GitHub → Settings → Rules / Environments / Code security."
