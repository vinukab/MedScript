# MedScript

A prescription-issuing web app for Sri Lankan medical officers: doctors sign up,
get a 7-day trial, manage patients, and issue digital prescriptions that are
checked for drug–allergy, drug–drug interaction, and duplicate-therapy risks
against a curated local formulary.

This is the v2 monorepo. The design rationale lives in the Architecture Plan
(ADRs) kept alongside this repo.

## Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **API:** NestJS (guards / pipes / interceptors / DI), Drizzle ORM, PostgreSQL (Neon, Singapore)
- **Web:** React 19 + Vite (served same-origin via a reverse proxy)
- **Contracts:** zod schemas shared by both sides (single source of truth)
- **Auth:** argon2id passwords, JWT access token + server-side refresh sessions
- **Logging:** pino with PII/health redaction

## Layout

```
apps/
  api/            NestJS API
  web/            React + Vite frontend
packages/
  contracts/      zod DTOs + inferred types (shared)
  db/             Drizzle schema, client, migrations, seed
  formulary/      FormularyProvider interface, curated seed, safety engine
```

### API modules
`auth` · `subscription` (trial/RBAC) · `patients` (+ history) · `prescriptions`
(+ safety) · `formulary` · `audit` — each is a controller → service → repository
slice wired by a Nest module.

## Prerequisites

- Node ≥ 20
- pnpm 11 (`corepack enable`)
- A PostgreSQL database (Neon recommended)

## Setup

```bash
pnpm install

# API config — copy the template and fill in real values
cp apps/api/.env.example apps/api/.env
#   DATABASE_URL       your Postgres connection string
#   JWT_ACCESS_SECRET  / JWT_REFRESH_SECRET  (>= 16 chars, different)
#   SMTP_*             optional; blank = emails are logged, not sent
```

The API validates all env at boot (fails fast on missing/weak secrets).

## Database

```bash
# Generate a migration after changing packages/db/src/schema.ts
pnpm --filter @medscript/db run db:generate

# Apply migrations
pnpm --filter @medscript/db run db:migrate

# Seed the curated formulary (idempotent) — build first, then seed
pnpm build
pnpm --filter @medscript/api run seed:formulary
```

## Develop

```bash
pnpm dev          # turbo: runs api + web in watch mode
```

- The web dev server proxies `/api` → the API (`http://localhost:4000`), so the
  app is same-origin and the refresh cookie is first-party `SameSite=Lax`.
- API listens on `PORT` (default 4000).

## Quality gate

```bash
pnpm typecheck    # tsc across all packages
pnpm build        # turbo build
pnpm test         # vitest unit tests (safety engine, subscription, services)
```

CI (`.github/workflows/ci.yml`) runs all three on every push/PR.

## API reference

With the API running, the generated OpenAPI spec is served at:

```
GET /openapi.json      # built from the zod contracts, so it never drifts
```

## Health

```
GET /health            # liveness + DB readiness (503 if the DB is unreachable)
```

## Notes

- Issued prescriptions are immutable (legal records); edits are rejected once issued.
- Records are never paywalled — an expired trial keeps read access; only writes require an active subscription.
- The formulary is a curated local set from open/authoritative sources (WHO EML / NMRA),
  behind a pluggable `FormularyProvider` so a licensed source can be swapped in later.
