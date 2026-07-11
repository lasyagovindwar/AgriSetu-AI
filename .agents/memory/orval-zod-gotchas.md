---
name: Orval + Zod v3 codegen gotchas in this workspace
description: Two reusable OpenAPI-spec pitfalls that break orval codegen in this monorepo's Node/Zod setup.
---

This workspace's orval codegen pipeline (OpenAPI YAML → Zod schemas + typed fetch hooks) has two
non-obvious failure modes worth checking before debugging generated output line-by-line:

1. **`format: email` breaks codegen.** Orval emits `zod.email()` for string fields with `format: email`,
   which is zod v4-only syntax. This workspace pins zod v3.25, so the generated file fails to typecheck.
   **Fix:** use plain `type: string` in the OpenAPI spec instead of `format: email`; validate email shape
   in route handlers if needed.

2. **A path param and a query param sharing a name/operation collide.** If an operation has both a path
   parameter and a query parameter, orval's generated `...Params` type triggers a TS2308 "duplicate export"
   collision. **Fix:** design each operation as either path-only (e.g. `/reports/{id}`) or query-only
   (e.g. `/reports/export?reportId=&format=`), never both types of params combined awkwardly on one route.

**Why this matters:** these errors show up as generic TypeScript errors in the generated file, not as
orval errors, so it's easy to waste time debugging the wrong layer. Check the OpenAPI spec source first.
