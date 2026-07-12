# Domain Doc Consumer Rules

## Layout

Single-context layout. The authoritative domain documentation lives at:

- **`domain.md`** (project root) — complete domain spec: tech stack, layering, DB schema, return format, error codes, validation, business constraints, API inventory
- **`CONTEXT.md`** (project root) — project context and overview
- **`docs/adr/`** — architecture decision records

## Mandatory Service Configuration Files

Every service module MUST provide these files at its root level for AI guidance:

| File | Description |
|------|-------------|
| `SERVICE.md` | Service overview, business responsibilities, relationships to other services |
| `API.md` | API endpoint catalog and request/response specifications |
| `TABLE.md` | Table documentation, primary keys, indexes, constraints |

## Consumer Rules

When engineering skills (`improve-codebase-architecture`, `diagnosing-bugs`, `tdd`, `qa`, etc.) need domain context, they MUST:

1. First read `domain.md` for the authoritative domain specification
2. Then read `CONTEXT.md` for project-level context
3. Consult `docs/adr/` for past architectural decisions

The hierarchy is: **domain.md > CONTEXT.md > docs/adr/ > code**. Code must never contradict documented specifications.
