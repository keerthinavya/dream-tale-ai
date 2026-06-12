# DreamTale AI

A magical, AI-powered personalized storytelling platform for children ages 3-12 that creates immersive, age-appropriate stories across multiple universes.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/dreamtale run dev` — run the frontend (port 18572)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + Framer Motion + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/profiles.ts` — Child profile schema
- `lib/db/src/schema/stories.ts` — Story schema
- `artifacts/api-server/src/routes/` — Express route handlers (profiles, stories, dashboard, health)
- `artifacts/api-server/src/lib/storyEngine.ts` — Story generation engine
- `artifacts/dreamtale/src/` — React frontend

## Architecture decisions

- Story generation is template-based (no external AI API required for MVP); stories are varied per universe (adventure, princess, hindu-mythology, bible, moral-educational)
- Stories support choose-your-adventure choices stored as JSON in a `choices` text column
- Dashboard aggregate endpoints compute stats live from PostgreSQL (profiles/stories counts, universe distribution, recent activity)
- Frontend uses Framer Motion for all animations; Recharts for dashboard universe chart

## Product

- **Landing page** — animated starry sky, hero section, features, how it works, testimonials, FAQ
- **Story creation wizard** — multi-step: child details → universe selection → story settings → generation
- **Story library** — browse/filter all stories by universe or favorite
- **Story reader** — animated page-turning book, voice controls UI, choose-your-adventure, night mode
- **Child profiles** — create/edit/delete profiles with avatars
- **Parent dashboard** — stats overview, universe distribution chart, recent stories, favorites

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Story `choices` field is stored as JSON string in DB; serialized/deserialized in route handler
- OpenAI integration requires account upgrade — story engine is currently template-based
- Always run codegen after changing `lib/api-spec/openapi.yaml`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
