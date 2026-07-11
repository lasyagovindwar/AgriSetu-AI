---
name: Adapting a Python/ML SaaS spec onto this monorepo's Node stack
description: Pattern for when a user's spec assumes a different stack (e.g. Python/FastAPI/Supabase, or a trained ML model) than what this Replit monorepo actually provides.
---

When a detailed product spec assumes infrastructure the workspace doesn't have (a different backend
language/framework, a different DB provider, a trained ML model artifact), adapt the *intent* onto the
monorepo's real stack rather than introducing a second runtime or faking capabilities that don't exist.

**Why:** Introducing a second language/runtime (e.g. spinning up Python alongside the Node/Express/Drizzle
monorepo) fragments tooling, workflows, and deployment for one feature. It's rarely worth it unless the user
explicitly asks for that stack or the capability genuinely cannot be approximated in the existing one.

**How to apply:**
- Map each spec requirement to the nearest equivalent already in the monorepo (FastAPI → Express, Supabase →
  Postgres+Drizzle already provisioned here).
- When the spec calls for a trained ML model and there's no training data/pipeline available, build a
  deterministic rule-based scorer that produces the same shape of output (score, label, confidence,
  recommendation) instead of faking a model or blocking on missing infra. Document this substitution
  explicitly in user-facing docs (e.g. replit.md) so it's never mistaken for a real trained model later.
- Don't silently pretend the substitution is the real thing — call it out once, in writing, in the project's
  own docs.
