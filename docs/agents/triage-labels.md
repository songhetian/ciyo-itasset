# Triage Labels Configuration

## Canonical Roles

The following label names are used by the triage skill. They match the default GitHub label names.

| Role | Label | Description |
|------|-------|-------------|
| Needs evaluation | `needs-triage` | Maintainer needs to evaluate the issue |
| Waiting on reporter | `needs-info` | Waiting for the reporter to provide more information |
| Ready for agent | `ready-for-agent` | Fully specified, AFK-ready — an agent can pick it up with no human context |
| Ready for human | `ready-for-human` | Needs human implementation |
| Will not fix | `wontfix` | The issue will not be actioned |

## Label Mapping

All roles use their default label names. No custom mappings are configured.

## Usage

When the triage skill processes an incoming issue, it will apply one of these labels to indicate the issue's state in the workflow.
