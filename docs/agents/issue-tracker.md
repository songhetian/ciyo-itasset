# Issue Tracker Configuration

## Location

Issues are tracked in GitHub Issues for the repository:

- **Repository**: `songhetian/ciyo-itasset`
- **URL**: https://github.com/songhetian/ciyo-itasset/issues

## Tooling

The `gh` CLI is used to create and manage issues.

## PRs as Request Surface

**Disabled** — external PRs are not treated as a triage surface. Only issues are processed by the triage workflow.

## Issue Creation

Use the standard GitHub issue creation flow with `gh issue create`.

## Issue Labels

See `docs/agents/triage-labels.md` for the label vocabulary used by the triage skill.

## Issue Lifecycle

Issues follow the standard GitHub flow:
1. Created → assigned a triage label
2. Triaged → moved to ready-for-agent or ready-for-human
3. Worked on → closed when complete
4. Won't fix → labeled with wontfix
