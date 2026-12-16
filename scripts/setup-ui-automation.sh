#!/usr/bin/env bash
# One-time setup for Claude Code + Playwright CLI UI automation.
#   1. project dependencies (includes @playwright/test, which ships `playwright cli`)
#   2. the Chromium browser engine
#   3. Microsoft's official `playwright-cli` skill into .claude/skills/playwright-cli
# Usage: bash scripts/setup-ui-automation.sh [--global]
#   --global  also install the standalone `playwright-cli` command (npm i -g @playwright/cli)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "→ Installing project dependencies"
npm install --no-audit --no-fund

if [[ "${1:-}" == "--global" ]]; then
  echo "→ Installing the standalone playwright-cli globally"
  npm install -g @playwright/cli@latest
  PW="playwright-cli"
else
  PW="npx --no-install playwright cli"
fi

echo "→ Playwright version: $(npx --no-install playwright --version)"

echo "→ Installing the Chromium browser engine"
npx --no-install playwright install chromium

echo "→ Installing the official playwright-cli skill for Claude Code"
$PW install --skills

echo
echo "Done. Open Claude Code in this folder and try:"
echo "  /ui-tester /demo/contact"
echo "See docs/UI-AUTOMATION.md for more."
