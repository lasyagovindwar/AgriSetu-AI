# AgriSetu AI

AI-powered perishable supply-chain risk platform: predicts spoilage risk for inventory batches, prioritizes shipments, raises alerts, and gives farmers/warehouse managers/distributors/retailers/cloud kitchens a live command center over their cold chain.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/agrisetu-ai run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Seed demo data (users/products/warehouses/batches/shipments/alerts/orders): `pnpm exec tsx artifacts/api-server/src/seed.ts` (run from repo root; script is a no-op if users already exist)
- Required env: `DATABASE_URL` (Postgres), `SESSION_SECRET` (JWT signing secret)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (`artifacts/api-server`), JWT auth via `jsonwebtoken` + `bcryptjs`
- DB: PostgreSQL + Drizzle ORM (`lib/db`)
- Validation: Zod, `drizzle-zod`
- API codegen: Orval, generating typed fetch hooks + Zod schemas from `lib/api-spec/openapi.yaml` into `lib/api-client-react` / `lib/api-zod`
- Frontend: React + Vite (`artifacts/agrisetu-ai`), TanStack Query, Recharts, shadcn/ui, wouter routing
- Build: esbuild (backend), Vite (frontend)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts (~40 operations). Regenerate hooks/schemas after editing.
- `lib/db/src/schema/` — Drizzle tables: users, products, warehouses, batches, shipments, alerts, reports, orders, notifications, auditLogs.
- `artifacts/api-server/src/routes/` — one router per resource, all behind `requireAuth` except `/auth/*` and `/health`.
- `artifacts/api-server/src/lib/riskEngine.ts` — the spoilage-risk scoring logic (see Architecture decisions below).
- `artifacts/agrisetu-ai/src/pages/` — one page per route; `layout.tsx` is the authenticated shell (sidebar + topbar).
- `artifacts/agrisetu-ai/src/lib/auth.ts` — localStorage JWT storage + wires `setAuthTokenGetter` so every generated API hook automatically attaches `Authorization: Bearer <token>`.

## Architecture decisions

- **Risk engine is a deterministic rule-based scorer, not a trained ML model.** It weighs temperature/humidity deviation from ideal range, shelf-life-consumed ratio, and transit/delay/distance factors into a 0-100 risk score, spoilage label, remaining shelf life, and a confidence score derived from input variance. This was a deliberate stack adaptation — see `.agents/memory/agrisetu-stack-adaptation.md` for why and how this diverges from the original spec.
- The original spec assumed Python/FastAPI/Supabase; this build maps that onto the monorepo's actual stack (Express/Postgres+Drizzle/Node) rather than introducing a second runtime.
- API server owns the `/api` path prefix on the shared proxy; the frontend calls hooks with plain `/api/...` paths (no `BASE_URL` prefix) since that prefix belongs to the API artifact, not the frontend artifact.
- Reports/batches export supports both CSV and XLSX (via the `xlsx` package) from the same endpoint via a `format` query param.

## Product

- Auth: register/login (JWT, roles: admin/farmer/warehouse_manager/distributor/retailer/cloud_kitchen).
- Dashboard: KPIs (inventory, risk buckets, today's shipments, revenue saved, waste prevented, prediction accuracy), risk distribution, 7-day spoilage forecast, warehouse health, category breakdown, delivery priority queue.
- Inventory (batches): CRUD, CSV import/export, XLSX export, QR code generation, on-demand risk re-prediction.
- Warehouses, Shipments (with computed priority score), Orders, Alerts (read/delete), Reports (generate + export), Notifications, Audit log.
- Architecture page documenting the platform's design for judges/stakeholders.

## User preferences

_None recorded yet._

## Gotchas

- Orval-generated Zod schemas target zod v3 syntax in this workspace — avoid `format: email` in the OpenAPI spec (emits v4-only `zod.email()`); use plain `type: string` instead.
- Don't combine a path param and a query param of the same name/shape on one operation — orval's generated `...Params` types collide (TS2308). Prefer query-only or path-only per operation.
- After changing `lib/api-spec/openapi.yaml`, always re-run codegen before using new hooks/schemas in routes or pages.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
