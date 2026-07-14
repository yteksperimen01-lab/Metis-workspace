# METIS — AI Workforce Operating System

> **1.0.0-alpha** · Hierarchical multi-agent platform · Owner: Rebimani Rujaku

METIS runs a company of AI agents the way an organization runs people: a CEO
orchestrator receives goals, delegates to department managers, managers assign
specialists, a reviewer quality-checks the output, and anything with external
side effects parks at a **human approval gate** before it ships.

## Principles

AI First · Modular Architecture · Multi Tenant · Event Driven · Agent Based ·
Plugin System · API First · Human Approval · Secure by Default

## Repository layout

```
metis/
├── apps/
│   ├── api/          # NestJS backend (agents, tasks, workflows, orchestrator, ...)
│   └── web/          # Next.js dashboard (TailwindCSS + Zustand)
├── packages/
│   └── shared/       # Domain types, task state machine, seed organization
├── docker-compose.yml  # PostgreSQL+pgvector, Redis, Temporal, MinIO
└── docs/ARCHITECTURE.md
```

## Quick start

```bash
npm install
npm run build

# infra (optional in the alpha — the API runs fully in-memory)
docker compose up -d

# terminal 1 — API on :4000
npm run dev:api

# terminal 2 — dashboard on :3000
npm run dev:web
```

Try the delegation loop end-to-end (no LLM keys needed — execution is simulated):

```bash
curl -X POST localhost:4000/api/v1/orchestrator/delegate \
  -H 'content-type: application/json' \
  -d '{"goal": "Write social media posts for the July product launch"}'
```

The goal is routed CEO → Marketing Manager → Social Media Specialist → Reviewer,
and because that specialist publishes externally, the task parks in
`waiting_approval`. Approve it via `POST /api/v1/approvals/:id/decide` or from
the dashboard's Overview page.

## The MVP organization

| Department | Agents |
|---|---|
| Executive | CEO Agent (orchestrator), Reviewer |
| Marketing | Marketing Manager, Copywriter, Market Researcher, Social Media Specialist |
| Sales | Sales Manager, Sales Specialist |

Tools in the alpha registry: Gmail, Google Drive, Google Calendar, Browser.
Finance, HR, Development, Operations and Customer Support are modeled but
disabled until later milestones.

## Hierarchy levels

`0 system → 1 orchestrator → 2 manager → 3 specialist → 4 worker → 5 reviewer`

## Task lifecycle

`created → planning → assigned → executing → reviewing → waiting_approval → completed`
(with `failed` / `cancelled` reachable from any live state — enforced by the
state machine in `packages/shared/src/types/task.ts`).

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js · TypeScript · TailwindCSS · Zustand |
| Backend | NestJS · TypeScript |
| Data | PostgreSQL + pgvector · Redis |
| Queue / Workflow | BullMQ · Temporal |
| Storage | S3-compatible (MinIO for local dev) |
| LLM | OpenAI · Anthropic · Google · DeepSeek · Mistral · Grok · OpenRouter |
| Observability | OpenTelemetry |

The alpha ships the domain model, API surface, orchestration loop and dashboard
against in-memory stores; the docker-compose services and provider adapters
plug in behind the same interfaces (see `docs/ARCHITECTURE.md`).

## Multi-tenancy

Every API request is scoped by the `x-workspace-id` header (default workspace
`default`). All stores partition by workspace.

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Build shared → api → web |
| `npm run typecheck` | Typecheck all workspaces |
| `npm run dev:api` | Start the API in watch mode on :4000 |
| `npm run dev:web` | Start the dashboard on :3000 |
