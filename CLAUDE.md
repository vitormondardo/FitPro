# FitPro — Claude Code Context

Multi-tenant **SaaS** for Physical Education professionals. Next.js 16 + PostgreSQL + JWT auth. Portuguese (pt-BR) UI.

## Commands

```bash
npm run dev      # dev server at localhost:3000
npm run build    # production standalone build
npm run start    # serve build
npm run lint     # ESLint
docker compose up --build   # full stack (app + postgres)
```

## Architecture

- **Framework:** Next.js App Router, React 19, JavaScript (no TypeScript)
- **DB:** PostgreSQL 13+ via `pg` (lib/db.js) — all queries parameterized
- **Auth:** bcrypt password hashing + JWT access/refresh in HTTP-only cookies, rotation on refresh
- **Validation:** Zod (lib/validation/schemas.js)
- **Tenancy:** every row owned by `owner_id` → repositories always filter by it
- **Path alias:** `@/` → project root

## Route Groups

| Group | Path | Auth |
|---|---|---|
| (marketing) | `/` | public landing |
| (auth) | `/login`, `/register` | public |
| (app) | `/dashboard`, `/alunos`, `/exercicios`, `/treinos` | requires session (guarded by `(app)/layout.js` + `middleware.js`) |
| api | `/api/auth/*`, `/api/students/*`, `/api/exercises`, `/api/workouts`, `/api/dashboard` | `requireUser()` inside handlers |

## Key Files

| File | Role |
|---|---|
| `middleware.js` | Route guard + security headers (CSP, HSTS, X-Frame, etc.) |
| `lib/db.js` | pg pool, `query(text, params)` and `getClient()` for transactions |
| `lib/auth/password.js` | `hashPassword`, `verifyPassword` (bcrypt cost 12) |
| `lib/auth/jwt.js` | `signAccessToken`, `signRefreshToken`, `verifyAccessToken`, `hashRefreshToken` |
| `lib/auth/session.js` | `setAuthCookies`, `clearAuthCookies`, `getSessionUser`, `requireUser` |
| `lib/api/response.js` | `ok/created/badRequest/...` helpers + `withErrorHandling` wrapper |
| `lib/api/rate-limit.js` | In-memory sliding-window limiter (swap for Redis in scale-out) |
| `lib/api/client.js` | Browser fetch wrapper with auto refresh on 401 |
| `lib/validation/schemas.js` | All Zod schemas |
| `lib/repositories/*` | Data access — every fn takes `ownerId` |
| `app/(app)/layout.js` | Server-side session check + redirect to /login if missing |
| `app/(app)/SidebarNav.js` | Client sidebar with logout |
| `components/ui/{Button,Input,Card}.js` | Shared design-system primitives |
| `db/schema.sql` | 7 tables: users, refresh_tokens, students, exercises, student_notes, workouts, workout_items |
| `Dockerfile` | Multi-stage standalone build, non-root user |
| `docker-compose.yml` | app + postgres with auto-migration mount |
| `k8s/` | Kubernetes manifests (namespace, secrets, app, db) |

## Database Tables

```
users ─── owns ─── students ─── workouts ─── workout_items → exercises
                       └── student_notes              ↑
                                                      │
                              owns ───────────────────┘
refresh_tokens (FK users)
```

All non-`users` tables carry `owner_id` for tenant isolation.

## Auth Flow

1. Login → bcrypt verify → issue access (15 min) + refresh (7d) → set HTTP-only cookies
2. Each request → middleware checks access cookie presence (cheap), route handler calls `requireUser()` (verify signature)
3. Access expired (401) → browser auto-POSTs `/api/auth/refresh` once → new tokens rotated, old refresh revoked
4. Logout → revoke refresh token in DB + clear cookies
5. Refresh reuse (token already revoked) → revoke ALL user tokens (theft detection)

## Security Conventions

- Never concatenate SQL — use `$1, $2` placeholders
- Never log/return raw passwords or refresh tokens
- Every repository function takes `ownerId` as first arg — pass `session.id` from `requireUser()`
- Every API handler wraps with `withErrorHandling` so Zod errors → 400, auth errors → 401, etc.
- New protected page → place under `app/(app)/` (auth handled by layout)

## What Does NOT Exist (don't add unless asked)

- TypeScript migration
- ORM (Prisma/Drizzle) — repositories are plain SQL by design
- Email/SMS (no transactional email provider wired)
- Stripe / billing
- Tests
