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
| (app) | `/dashboard`, `/alunos`, `/exercicios`, `/treinos` | requires trainer session (guarded by `(app)/layout.js` + `middleware.js`) |
| aluno | `/aluno/login` (public), `/aluno/blog` (requires student session) | guarded by `middleware.js` + `app/aluno/blog/page.js` |
| api | `/api/auth/*`, `/api/students/*`, `/api/exercises`, `/api/workouts`, `/api/dashboard` | `requireUser()` inside handlers (trainer) |
| api | `/api/student-auth/*`, `/api/blog/posts` | `requireStudent()` inside handlers (student) |

## Key Files

| File | Role |
|---|---|
| `middleware.js` | Route guard (trainer + student) + security headers (CSP, HSTS, X-Frame, etc.) |
| `lib/db.js` | pg pool, `query(text, params)` and `getClient()` for transactions |
| `lib/auth/password.js` | `hashPassword`, `verifyPassword` (bcrypt cost 12) |
| `lib/auth/jwt.js` | `signAccessToken`, `signRefreshToken`, `verifyAccessToken`, `hashRefreshToken` |
| `lib/auth/session.js` | Trainer session: `setAuthCookies`, `clearAuthCookies`, `getSessionUser`, `requireUser` |
| `lib/auth/studentSession.js` | Student session (separate cookies, `typ: 'student'` claim): `setStudentAuthCookies`, `getSessionStudent`, `requireStudent` |
| `lib/api/response.js` | `ok/created/badRequest/...` helpers + `withErrorHandling` wrapper (maps Postgres unique-violation `23505` → 409) |
| `lib/api/rate-limit.js` | In-memory sliding-window limiter (swap for Redis in scale-out) |
| `lib/api/client.js` | Browser fetch wrapper for trainer pages, auto refresh on 401 via `/api/auth/refresh` |
| `lib/api/studentClient.js` | Same as above for student/blog pages, refreshes via `/api/student-auth/refresh` |
| `lib/validation/schemas.js` | All Zod schemas |
| `lib/repositories/*` | Data access — every fn takes `ownerId` (trainer-scoped) |
| `lib/repositories/studentTokens.js` | Student refresh-token storage (mirrors the trainer one in `repositories/users.js`) |
| `lib/repositories/posts.js` | Blog posts: `listPosts(ownerId)`, `createPost(ownerId, studentId, data)` |
| `app/(app)/layout.js` | Server-side trainer session check + redirect to /login if missing |
| `app/(app)/SidebarNav.js` | Client sidebar with logout |
| `app/aluno/layout.js` | Student shell (header + logout if logged in) |
| `app/aluno/blog/page.js` | Server-side student session check + redirect to /aluno/login if missing |
| `app/aluno/blog/BlogFeed.js` | Client: feed + photo upload (converted to base64 client-side) |
| `components/ui/{Button,Input,Card}.js` | Shared design-system primitives |
| `db/schema.sql` | 9 tables: users, refresh_tokens, students, exercises, student_notes, workouts, workout_items, student_refresh_tokens, student_posts |
| `Dockerfile` | Multi-stage standalone build, non-root user |
| `docker-compose.yml` | app + postgres with auto-migration mount |
| `k8s/` | Kubernetes manifests (namespace, secrets, app, db) |

## Database Tables

```
users ─── owns ─── students ─── workouts ─── workout_items → exercises
                       │   └── student_notes              ↑
                       │                                  │
                       │         owns ───────────────────┘
                       ├── student_posts (blog — photo + caption, owner_id scoped)
                       └── student_refresh_tokens (student's own login session)
refresh_tokens (FK users)
```

All non-`users` tables carry `owner_id` for tenant isolation. Every student gets a login (`email` unique + `password_hash`) set by the trainer at creation (`POST /api/students`, both required); the trainer can reset either later via `PUT /api/students/[id]/access`. These columns stay nullable at the DB level for backward compatibility with rows inserted outside the app (e.g. `db/seed.sql`), but the app always sets them going forward.

## Auth Flow

**Trainer:**
1. Login → bcrypt verify → issue access (15 min) + refresh (7d) → set HTTP-only cookies
2. Each request → middleware checks access cookie presence (cheap), route handler calls `requireUser()` (verify signature)
3. Access expired (401) → browser auto-POSTs `/api/auth/refresh` once → new tokens rotated, old refresh revoked
4. Logout → revoke refresh token in DB + clear cookies
5. Refresh reuse (token already revoked) → revoke ALL user tokens (theft detection)

**Student:** identical flow, fully separate — own cookies (`fitpro_student_access`/`fitpro_student_refresh`), own JWTs (payload carries `typ: 'student'` + `ownerId`), own refresh-token table (`student_refresh_tokens`), own routes (`/api/student-auth/*`). Every student gets login credentials when created (mandatory `email` + `password` in the create-student form); the trainer can reset them later via the "Login do aluno" card on `/alunos/[id]`. Today the only resource behind that login is the blog feed (`/api/blog/posts`, scoped to `student.ownerId` so each trainer's students only see their own trainer's mural) — but the login itself is a general platform credential, not blog-specific, so future student-facing pages reuse the same session.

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
