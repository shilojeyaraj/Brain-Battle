# API Reference

Brain Battle exposes a REST API implemented as Next.js Route Handlers under
`src/app/api/**/route.ts`. Each folder maps to a path; the HTTP verbs are the
exported functions (`GET`, `POST`, `PATCH`, `DELETE`) in that route's file.

> This document covers conventions and a complete endpoint catalog. The
> `/api/health` endpoint is documented in full as a worked example; when you add
> or change an endpoint, add its request/response schema in the matching section.

## Conventions

- **Base URL:** `/api` (same origin as the app, e.g. `https://brain-battle.app/api`).
- **Format:** JSON request and response bodies (`Content-Type: application/json`).
  File uploads use `multipart/form-data`.
- **Authentication:** session-based via an HTTP-only cookie set at login. Protected
  routes return `401 Unauthorized` without a valid session. Admin routes require
  an admin session.
- **Validation:** request bodies are validated with Zod; invalid input returns
  `400 Bad Request` with a sanitized error message.
- **Rate limiting:** sensitive routes are rate-limited; exceeding the limit
  returns `429 Too Many Requests`.
- **Errors:** error responses use the shape `{ "error": string }` (messages are
  sanitized so internal details are not leaked).

### Common status codes

| Code  | Meaning                                            |
| ----- | -------------------------------------------------- |
| `200` | Success                                            |
| `201` | Resource created                                   |
| `400` | Validation error                                   |
| `401` | Not authenticated                                  |
| `403` | Authenticated but not authorized                   |
| `404` | Not found                                          |
| `429` | Rate limited                                       |
| `500` | Unexpected server error                            |
| `503` | Service unavailable / degraded (see `/api/health`) |

---

## Worked example: `GET /api/health`

Liveness/readiness probe used by monitoring and container healthchecks. Requires
no authentication.

**Request**

```http
GET /api/health
```

**Response `200 OK`** (healthy) — returns `503` if the database is unreachable or
required env vars are missing (`status` becomes `degraded`/`unhealthy`):

```json
{
  "status": "healthy",
  "timestamp": "2026-06-11T12:00:00.000Z",
  "uptime": 1234.56,
  "version": "0.1.0",
  "environment": "production",
  "checks": {
    "database": { "status": "healthy", "responseTime": 12 },
    "api": { "status": "healthy", "responseTime": 18 }
  }
}
```

| Field             | Type                                     | Description                                     |
| ----------------- | ---------------------------------------- | ----------------------------------------------- |
| `status`          | `"healthy" \| "degraded" \| "unhealthy"` | Overall health                                  |
| `uptime`          | number                                   | Process uptime in seconds                       |
| `version`         | string                                   | `NEXT_PUBLIC_APP_VERSION`                       |
| `environment`     | string                                   | `NODE_ENV`                                      |
| `checks.database` | object                                   | Supabase connectivity + response time (ms)      |
| `checks.api`      | object                                   | API self-check + total response time (ms)       |
| `checks.env`      | object                                   | Present only when required env vars are missing |

---

## Endpoint catalog

All routes below live under `/api`. See each route's `route.ts` for the exact
verbs, request schema, and response shape.

### Auth & accounts

| Endpoint                                                 | Purpose                                |
| -------------------------------------------------------- | -------------------------------------- |
| `/auth/signup`                                           | Create an account                      |
| `/auth/login`                                            | Start a session                        |
| `/auth/verify-mfa`                                       | Verify an email MFA challenge          |
| `/auth/webauthn/register` · `/verify-registration`       | Register a WebAuthn credential         |
| `/auth/webauthn/authenticate` · `/verify-authentication` | Authenticate with WebAuthn             |
| `/user/current`                                          | Get the current authenticated user     |
| `/user-profile`                                          | Read/update the current user's profile |
| `/account/delete`                                        | Delete the current account             |

### Admin

| Endpoint                                          | Purpose                  |
| ------------------------------------------------- | ------------------------ |
| `/admin/login` · `/admin/logout` · `/admin/check` | Admin session management |
| `/admin/users` · `/admin/users/[userId]`          | List/manage users        |
| `/admin/users/grant-pro`                          | Grant Pro to a user      |

### Study notes, quizzes & AI

| Endpoint                      | Purpose                                    |
| ----------------------------- | ------------------------------------------ |
| `/notes` · `/notes/[id]`      | Generate, list, and fetch study notes      |
| `/generate-quiz`              | Generate a quiz from a document            |
| `/evaluate-answer`            | Evaluate a submitted answer (LLM-assisted) |
| `/quiz-questions/[sessionId]` | Fetch questions for a quiz session         |
| `/embeddings`                 | Create embeddings for semantic search      |
| `/semantic-search`            | Vector search across a user's content      |

### Multiplayer & rooms

| Endpoint                                 | Purpose                           |
| ---------------------------------------- | --------------------------------- |
| `/rooms/create` · `/rooms/join`          | Create or join a multiplayer room |
| `/quiz-results` · `/multiplayer-results` | Submit/fetch results              |
| `/cheat-events`                          | Report anti-cheat violations      |
| `/player-stats` · `/user-stats`          | Per-player and per-user stats     |

### Clans & classrooms

| Endpoint                                          | Purpose                           |
| ------------------------------------------------- | --------------------------------- |
| `/clans/create` · `/clans/join` · `/clans/leave`  | Clan membership                   |
| `/clans/list` · `/clans/members` · `/clans/stats` | Clan queries                      |
| `/clans/sessions/create`                          | Start a Kahoot-style live session |

### Gamification

| Endpoint                                                     | Purpose                    |
| ------------------------------------------------------------ | -------------------------- |
| `/achievements/list` · `/achievements/check`                 | Achievements               |
| `/achievements/check-migration` · `/achievements/diagnose`   | Achievement maintenance    |
| `/user/streak` · `/streak-preview`                           | Daily streaks              |
| `/leaderboard-preview`                                       | Public leaderboard preview |
| `/tutorial/check` · `/tutorial/complete` · `/tutorial/reset` | Onboarding tutorial state  |

### Subscriptions & payments (Stripe)

| Endpoint                                                                   | Purpose                         |
| -------------------------------------------------------------------------- | ------------------------------- |
| `/stripe/create-checkout`                                                  | Start a Stripe Checkout session |
| `/stripe/create-portal-session`                                            | Open the billing portal         |
| `/stripe/webhook`                                                          | Stripe webhook receiver         |
| `/stripe/subscription-status`                                              | Current subscription status     |
| `/stripe/cancel-subscription` · `/stripe/resume-subscription`              | Manage subscription             |
| `/subscription/status` · `/subscription/limits` · `/subscription/set-free` | Plan status & limits            |

### Operations & monitoring

| Endpoint                     | Purpose                          |
| ---------------------------- | -------------------------------- |
| `/health`                    | Health check (documented above)  |
| `/monitoring`                | Internal monitoring data         |
| `/test-sentry` · `/test-env` | Diagnostics (non-production use) |

---

## Adding a new endpoint

1. Create `src/app/api/<path>/route.ts` and export the relevant verb handler(s).
2. Validate the request body with a Zod schema (`src/lib/schemas` or `src/lib/validation`).
3. Enforce auth, ownership, and rate limits as appropriate.
4. Document the endpoint in the matching section above with its request/response shape.
5. Add tests (unit for logic, integration for the route) — see `tests/integration`.
