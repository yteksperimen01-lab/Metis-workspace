# METIS Architecture

## Overview

METIS is a hierarchical multi-agent platform: goals enter at the top, are
decomposed and delegated down an org chart of AI agents, and results flow back
up through review and human approval.

```mermaid
flowchart TD
    U[User goal] --> CEO[CEO Agent · L1 orchestrator]
    CEO --> MM[Marketing Manager · L2]
    CEO --> SM[Sales Manager · L2]
    MM --> CW[Copywriter · L3]
    MM --> MR[Market Researcher · L3]
    MM --> SMS[Social Media Specialist · L3]
    SM --> SS[Sales Specialist · L3]
    CW & MR & SMS & SS --> REV[Reviewer · L5]
    REV --> GATE{Human approval gate}
    GATE -->|approved| DONE[Completed]
    GATE -->|rejected| CW
```

## Hierarchy levels

| Level | Role | Responsibility |
|---|---|---|
| 0 | System | Platform runtime, scheduling, guardrails |
| 1 | Orchestrator | Receives goals, routes to departments (CEO Agent) |
| 2 | Manager | Owns a department, picks specialists |
| 3 | Specialist | Executes domain work |
| 4 | Worker | Bulk/parallel sub-execution under a specialist |
| 5 | Reviewer | Quality gate before approval/delivery |

## Modules (apps/api)

| Module | Purpose |
|---|---|
| `agents` | Agent registry: hierarchy, skills, tools, permissions, LLM config |
| `departments` | Org chart of departments and their managers |
| `orchestrator` | The delegation loop (goal → chain → execution → review → gate) |
| `tasks` | Task CRUD + the state machine with full status history |
| `workflows` | Workflow definitions (7-stage pipeline) and runs |
| `approvals` | Human-in-the-loop approval queue |
| `memory` | Layered memory (10 scopes), pgvector semantic index planned |
| `tools` | Tool registry + per-agent access & permission enforcement |
| `llm` | Provider-agnostic LLM gateway (7 providers) |

## Execution model

1. **Planner** — orchestrator turns a goal into a task and routes a department.
2. **Decomposer** — managers split large tasks into subtasks (parent/child).
3. **Scheduler** — tasks queue per agent (BullMQ once Redis is wired).
4. **Executor** — specialist runs its agent loop through the LLM gateway,
   bounded by `maxIterations`, `timeoutMs` and `retry`.
5. **Reviewer** — L5 agent checks output quality.
6. **Approval** — side-effecting output parks for a human decision.
7. **Reporter** — results and status history roll up the chain.

## Security model

- **Secure by default** — no tool or provider works without explicit config.
- **Permissions** — `read / write / approve / execute / delete / manage / admin`
  per agent; tools declare a required permission and the registry enforces both
  the grant and the permission before invocation.
- **Human approval** — agents flagged `approvalRequired` (anything that
  publishes externally) cannot complete a task without a human decision.
- **Multi-tenancy** — every entity and every store is partitioned by
  `workspaceId`; requests carry `x-workspace-id`.

## Persistence strategy

The alpha runs on `WorkspaceStore`, an in-memory, workspace-partitioned store
behind which all services are written. The production path swaps in:

- **PostgreSQL** for entities (agents, tasks, workflows, approvals)
- **pgvector** for the `knowledge` memory scope (semantic retrieval)
- **Redis** for cache + BullMQ task queues
- **Temporal** for durable workflow execution
- **S3-compatible storage** for artifacts

Because services depend only on the store interface, none of the domain logic
changes when the real infrastructure lands (`docker-compose.yml` already
provisions all four services for local development).

## Roadmap

- [x] Domain model, seed organization, task state machine
- [x] API surface for all core modules
- [x] Orchestrator delegation loop with approval gates
- [x] Dashboard (overview, agents, tasks, workflows, departments, analytics, memory, logs, billing, settings)
- [ ] PostgreSQL/pgvector persistence
- [ ] Real LLM provider adapters + streaming agent loop
- [ ] BullMQ scheduling, Temporal workflows
- [ ] Tool integrations (Gmail, Drive, Calendar, Browser) via OAuth
- [ ] AuthN/AuthZ, workspace management, billing metering
- [ ] Remaining departments (Finance, HR, Development, Operations, Support)
