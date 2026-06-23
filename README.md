# FitPro

SaaS platform for Physical Education professionals — manage students, exercise libraries, customized workout programs, and evolution notes.

Built with **Next.js + PostgreSQL + JWT auth**, deployable via **Docker** or **Kubernetes**.

---

## Highlights

- **Multi-tenant SaaS** — each trainer has their own isolated data
- **Student blog** — students log in separately and post exercise photos to a per-trainer feed
- **JWT auth** — short-lived access tokens, rotating refresh tokens, HTTP-only cookies (separate sessions for trainers and students)
- **bcrypt** password hashing (cost 12)
- **Parameterized SQL** end-to-end — SQL-injection-safe by design
- **Defense-in-depth** — CSP, HSTS, X-Frame-Options, rate limiting, input validation
- **Modern UI** — Tailwind 4, polished landing page, sales-ready aesthetic
- **Production deployments** — multi-stage Dockerfile + Kubernetes manifests

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Runtime | Node.js 20 |
| UI | React 19 + Tailwind CSS 4 |
| Database | PostgreSQL 13+ (via node-postgres) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | Zod |
| Container | Docker (multi-stage, standalone build) |
| Orchestration | Kubernetes manifests included |

---

## Architecture

```
                ┌──────────────┐
                │   Browser    │ HTTP-only cookies (access + refresh)
                └──────┬───────┘
                       │
                       ▼
        ┌────────────────────────────┐
        │   Next.js App Router       │
        │  ┌──────────────────────┐  │
        │  │ middleware.js        │  │  ← route guard + security headers
        │  │  (/(marketing) → ok) │  │
        │  │  (/(auth) → ok)      │  │
        │  │  (/(app)/* → JWT)    │  │  ← trainer session
        │  │  (/aluno/blog → JWT) │  │  ← separate student session
        │  └──────────┬───────────┘  │
        │             │              │
        │     ┌───────▼─────────┐    │
        │     │  Route Handlers │    │  ← lib/api/response.js
        │     │  /api/auth/*    │    │  ← validation via Zod
        │     │  /api/students  │    │
        │     │  /api/exercises │    │
        │     │  /api/workouts  │    │
        │     │  /api/student-auth/* │ ← student login/refresh/logout
        │     │  /api/blog/posts │   │ ← student-authored photo posts
        │     └───────┬─────────┘    │
        │             │              │
        │     ┌───────▼─────────┐    │
        │     │  Repositories   │    │  ← lib/repositories/*
        │     │  (parameterized │    │  ← all queries scoped by owner_id
        │     │   SQL only)     │    │
        │     └───────┬─────────┘    │
        └─────────────┼──────────────┘
                      │
                      ▼
              ┌───────────────┐
              │  PostgreSQL   │  ← users, students, exercises,
              │   (per-tenant │     workouts, workout_items,
              │   isolation)  │     student_notes, refresh_tokens,
              │               │     student_posts, student_refresh_tokens
              └───────────────┘
```

### Route Groups

| Group | Path | Auth | Description |
|---|---|---|---|
| `(marketing)` | `/` | public | Landing page (sales) |
| `(auth)` | `/login`, `/register` | public | Auth pages |
| `(app)` | `/dashboard`, `/alunos`, `/exercicios`, `/treinos` | trainer session | Protected dashboard |
| `aluno` | `/aluno/login` (public), `/aluno/blog` (required) | student session | Student blog (photos of exercises) |
| `api/*` | `/api/...` | varies | JSON endpoints |

### Folder layout

```
fitPro/
├── app/
│   ├── (marketing)/             # public landing
│   ├── (auth)/                  # login / register
│   ├── (app)/                   # protected dashboard (trainer)
│   │   ├── dashboard/
│   │   ├── alunos/
│   │   ├── exercicios/
│   │   ├── treinos/
│   │   └── SidebarNav.js
│   ├── aluno/                   # student blog (separate session)
│   │   ├── login/
│   │   ├── blog/{page.js,BlogFeed.js}
│   │   ├── layout.js
│   │   └── LogoutButton.js
│   ├── api/
│   │   ├── auth/{login,register,logout,refresh,me}/route.js
│   │   ├── student-auth/{login,refresh,logout}/route.js
│   │   ├── students/route.js + [id]/route.js + [id]/notes/route.js + [id]/access/route.js
│   │   ├── exercises/route.js
│   │   ├── workouts/route.js
│   │   ├── blog/posts/route.js
│   │   └── dashboard/route.js
│   ├── globals.css
│   └── layout.js
├── components/ui/               # Button, Input, Card
├── lib/
│   ├── auth/{password,jwt,session,studentSession}.js
│   ├── api/{response,client,studentClient,rate-limit}.js
│   ├── repositories/{users,students,exercises,workouts,posts,studentTokens}.js
│   ├── validation/schemas.js
│   └── db.js                    # pg connection pool
├── db/
│   ├── schema.sql               # 9 tables + triggers
│   └── seed.sql
├── k8s/                         # namespace, app, db, secrets
├── middleware.js                # security headers + route guard
├── Dockerfile                   # multi-stage standalone build
└── docker-compose.yml           # app + postgres
```

---

## Security

| Concern | Mitigation |
|---|---|
| **SQL Injection** | All queries use `$1, $2…` parameterization via `pg` |
| **Password storage** | bcrypt with cost 12 |
| **Session theft** | HTTP-only `Secure` `SameSite=Lax` cookies — JS cannot read tokens |
| **Token replay** | Refresh tokens hashed (SHA-256) in DB, rotated on every refresh; reuse triggers full revoke |
| **XSS** | CSP header restricts script sources |
| **Clickjacking** | `X-Frame-Options: DENY` + `frame-ancestors 'none'` in CSP |
| **MIME sniffing** | `X-Content-Type-Options: nosniff` |
| **HTTPS downgrade** | HSTS with preload (production only) |
| **Brute force** | Per-IP rate limiting on login (10/min) and register (5/min) |
| **Tenant isolation** | Every repository call carries `owner_id` from the JWT; no cross-tenant reads possible |
| **Student/trainer separation** | Students authenticate with their own JWTs (`typ: 'student'`), cookies, and refresh-token table — never share a session with the trainer login |
| **Mass assignment** | Zod schemas explicitly enumerate allowed fields |
| **Secrets** | `.env.local` git-ignored; `JWT_*` secrets required in production (`throw` on boot if missing) |

---

## Getting Started — Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# edit values, especially JWT_ACCESS_SECRET and JWT_REFRESH_SECRET
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 3. Create the database in PgAdmin 4

- Right-click *Databases* → *Create* → name it `fitpro`
- Open Query Tool, paste `db/schema.sql`, run
- (optional) paste `db/seed.sql` to load demo user (`demo@fitpro.app` / `Demo@1234`) and two demo students with blog login (`ana.martins@fitpro.app` / `bruno.lima@fitpro.app`, password `Aluno@123`)

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Running with Docker

```bash
# Generate secrets
export JWT_ACCESS_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))")
export JWT_REFRESH_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))")
export PGPASSWORD=strong-password

docker compose up --build
```

This starts:
- **db** — PostgreSQL 16 (port 5432), auto-runs schema + seed
- **app** — FitPro Next.js standalone (port 3000), waits for db health

---

## Deploying to Kubernetes

```bash
kubectl apply -f k8s/namespace.yaml
kubectl -n fitpro create secret generic fitpro-secrets \
  --from-literal=PGPASSWORD=… \
  --from-literal=JWT_ACCESS_SECRET=… \
  --from-literal=JWT_REFRESH_SECRET=…
kubectl apply -f k8s/db.yaml          # dev cluster only — use managed PG in prod
kubectl apply -f k8s/app.yaml
```

The Deployment runs as non-root, drops all capabilities, and includes liveness/readiness probes.

---

## API Reference

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{ fullName, email, password, cref? }` |
| POST | `/api/auth/login` | — | `{ email, password }` |
| POST | `/api/auth/logout` | — | — |
| POST | `/api/auth/refresh` | refresh cookie | — |
| GET  | `/api/auth/me` | ✓ | — |
| GET  | `/api/dashboard` | ✓ | — |
| GET / POST | `/api/students` | ✓ | `{ name, age, goal, phone?, email, password }` — `email`/`password` are the student's own login |
| GET / DELETE | `/api/students/[id]` | ✓ | — |
| POST | `/api/students/[id]/notes` | ✓ | `{ date, text }` |
| GET / POST | `/api/exercises` | ✓ | `{ name, muscleGroup, description? }` |
| POST | `/api/workouts` | ✓ | `{ studentId, name, date?, notes?, items[] }` |
| PUT | `/api/students/[id]/access` | ✓ (trainer) | `{ email, password }` — resets the student's login credentials |
| POST | `/api/student-auth/login` | — | `{ email, password }` |
| POST | `/api/student-auth/logout` | — | — |
| POST | `/api/student-auth/refresh` | student refresh cookie | — |
| GET / POST | `/api/blog/posts` | ✓ (student) | `{ caption?, photoMime, photoData }` — `photoData` is base64, max ~5MB |

All responses: `{ data: ... }` on success, `{ error: { message, details? } }` on failure.

---

## Scripts

```bash
npm run dev      # development with Turbopack
npm run build    # production build (standalone)
npm run start    # serve production build
npm run lint     # ESLint
```

---

## Roadmap

- [ ] Email confirmation + password reset
- [ ] Multi-trainer organizations (Studio plan)
- [ ] Stripe billing
- [ ] PDF export of workout cards
- [ ] Evolution charts (weight, body fat, performance)
- [ ] Mobile app (React Native sharing the same API)
- [ ] Two-factor authentication
