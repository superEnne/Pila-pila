# Pila-Pila

A crowdsourced Barangay/LGU Queue Tracker for the Philippines. Citizens check real-time, community-reported wait times and service availability before heading to their local government office.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/pila-pila run dev` — run the frontend (port 24201)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle table definitions (barangays, services, statusReports)
- `artifacts/api-server/src/routes/` — Express route handlers (barangays, services, reports, summary)
- `artifacts/pila-pila/src/pages/` — React pages (Home, Barangays, BarangayDetail, ServiceDetail, ReportStatus)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod validation schemas (do not edit)

## Architecture decisions

- Contract-first OpenAPI: spec gates codegen which gates frontend hooks. Never hand-write what codegen produces.
- Crowdsourced status: no auth required to submit reports — lowers friction for civic participation.
- Latest status per service is computed at query time by fetching the most recent `status_reports` row per service.
- `selectDistinctOn` (Postgres-only) is used in the summary endpoint for efficient latest-status aggregation.
- Body schema names use entity-shaped names (e.g. `StatusReportInput`, not `SubmitReportBody`) to avoid Orval TS2308 collisions.

## Product

- **Home dashboard** — live activity feed of recent reports, system-wide status counts, CTA to find your barangay
- **Barangay Directory** — searchable/filterable list of all barangays with service counts
- **Barangay Detail** — all services at a barangay with current status badges and wait times
- **Service Detail** — full report history with floating "Report Status" button
- **Report Form** — focused form to submit crowdsourced status (Online/Offline/Fast/Slow/Closed + wait time + optional note)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, always re-run `pnpm --filter @workspace/api-spec run codegen` before using updated types.
- After DB schema changes, run `pnpm run typecheck:libs` to rebuild the `@workspace/db` composite lib so route handlers see the new exports.
- Do NOT add query parameters named `*Params` to an operation if that same name could collide with what Orval auto-generates for path params — prefer removing optional query params and defaulting them server-side.
- `wouter` hooks (`useState`, etc.) must be imported from `"react"`, not `"wouter/preact"`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
