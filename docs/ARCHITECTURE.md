# Architecture

This document gives a high-level overview of how Brain Battle is structured.
For setup and usage, see the [README](../README.md).

## System context

Brain Battle is a single Next.js 15 (App Router) application deployed on Vercel.
It serves the web UI, hosts all API routes as serverless functions, and talks to
Supabase (Postgres + pgvector + Realtime) for persistence, plus a handful of
external services for AI, payments, and observability.

```mermaid
flowchart TD
    User[Browser] -->|HTTPS| Next[Next.js App on Vercel]

    subgraph App[Next.js Application]
        UI[App Router pages & React components]
        API[API routes - /app/api/*]
        Lib[Domain logic - /src/lib/*]
        UI --> API
        API --> Lib
    end

    Next --- App

    Lib -->|SQL / Realtime / pgvector| Supabase[(Supabase: Postgres + pgvector + Realtime)]
    Lib -->|notes & quiz generation| AI[AI providers: Moonshot / OpenRouter / OpenAI]
    Lib -->|subscriptions & webhooks| Stripe[Stripe]
    App -->|errors| Sentry[Sentry]
    App -->|product analytics| PostHog[PostHog]
```

## Layers

The codebase is organized into clear layers, each with one responsibility:

| Layer             | Location                                  | Responsibility                                                       |
| ----------------- | ----------------------------------------- | -------------------------------------------------------------------- |
| **Presentation**  | `src/app/**` (pages), `src/components/**` | Server/Client React components, routing, layouts                     |
| **API**           | `src/app/api/**/route.ts`                 | HTTP entry points (REST), request validation, auth checks            |
| **Domain logic**  | `src/lib/**`                              | Business rules — AI agents, quiz evaluation, XP, subscriptions, auth |
| **Data access**   | `src/lib/supabase/**`, `src/db/**`        | Supabase clients (browser/server/admin), Drizzle schema              |
| **Cross-cutting** | `src/lib/{security,monitoring,utils}/**`  | Validation, rate limiting, logging, error sanitization, retries      |

Keeping HTTP concerns in `route.ts` and business rules in `src/lib` means the
core logic is independently unit-testable (which is what our coverage gate
targets — see [`jest.config.js`](../jest.config.js)).

## Key subsystems

### AI study-notes pipeline (multi-agent)

Note and quiz generation is orchestrated as a set of agents (`src/lib/agents`,
`src/lib/ai`). Content extraction, complexity analysis, concept organization,
and question generation run in parallel where possible to reduce latency. A
shared prompt-rules file plus content distillation (`src/lib/prompt`) keeps
prompts lean for faster responses. The provider is pluggable through an AI
client factory (`src/lib/ai/client-factory.ts`) that selects Moonshot,
OpenRouter, or OpenAI based on configuration.

### Document processing

Uploaded PDFs/DOCX/PPTX are parsed by a unified extractor
(`src/lib/pdf-unified-extractor.ts` and friends) with fallbacks for scanned /
image-based PDFs via `pdfjs-dist` and `canvas`. Extracted text feeds the AI
pipeline and is embedded (OpenAI embeddings) for pgvector semantic search.

### Real-time multiplayer

Rooms, live progress, member lists, and cheat alerts use Supabase Realtime
channels. Anti-cheat (tab-switch detection, timing analysis) emits violation
events consumed live by the room host.

### Auth & sessions

Custom session-based auth (`src/lib/auth`) signs cookies with `SESSION_SECRET`,
backed by bcrypt password hashing and optional WebAuthn / email MFA. An admin
surface is gated separately (`src/lib/auth/admin-auth.ts`).

### Payments

Stripe powers Pro subscriptions (`src/lib/stripe`). The freemium model only
requires the clan creator to be Pro; members join free, supporting up to 500
participants per session. Webhooks reconcile subscription state.

## Request flow (example: generate notes)

1. Client uploads a document to a notes API route.
2. The route validates input (Zod), checks the session, and enforces rate limits
   and subscription limits.
3. Domain logic extracts text, distills content, and runs the agent pipeline
   against the configured AI provider.
4. Results are persisted to Supabase and returned to the client; embeddings are
   written for later semantic search.

## Cross-cutting concerns

- **Validation** — Zod schemas (`src/lib/schemas`, `src/lib/validation`).
- **Security** — input validation, ownership checks, file magic-number checks,
  rate limiting (`src/lib/security`, `src/middleware`), and security headers set
  in `next.config.ts`.
- **Observability** — Sentry for errors, PostHog for analytics, a `/api/health`
  endpoint for uptime checks, and a structured logger that is quiet in prod.
- **Resilience** — retry with backoff and a circuit breaker (`src/lib/utils/retry.ts`).

## Deployment

- **Production:** Vercel (managed Supabase as the database).
- **Containers:** a multi-stage [`Dockerfile`](../Dockerfile) builds the Next.js
  standalone output; [`docker-compose.yml`](../docker-compose.yml) runs the app
  with a local Postgres for self-hosted / end-to-end local runs.
- **CI/CD:** GitHub Actions ([`ci.yml`](../.github/workflows/ci.yml)) runs lint,
  type check, tests + coverage, and a production build on every push/PR;
  [`release.yml`](../.github/workflows/release.yml) publishes a GitHub Release on
  version tags; [`codeql.yml`](../.github/workflows/codeql.yml) runs SAST.

## Diagram source

The diagram above is written in [Mermaid](https://mermaid.js.org/) and renders
natively on GitHub. Update it inline when the architecture changes; export a PNG
to `docs/assets/` if you need a static copy for slides.
