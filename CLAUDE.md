# FitPro — Claude Code Context

Web app for personal trainers to manage gym students, exercises, and workout programs. MVP, fully client-side (no backend). Portuguese (pt-BR) UI.

## Commands

```bash
npm run dev      # development server at localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

## Architecture

- **Framework:** Next.js App Router, React 19, JavaScript (no TypeScript)
- **Styling:** Tailwind CSS 4 with PostCSS
- **State:** Custom hook `lib/useFitProStore.js` — single source of truth for all data
- **Persistence:** Browser `localStorage` via `lib/useLocalStorage.js` — no backend, no API
- **Path alias:** `@/` maps to project root (`jsconfig.json`)

## Key Files

| File | Role |
|---|---|
| `lib/useFitProStore.js` | All business logic: CRUD for students, exercises, workouts, notes |
| `lib/useLocalStorage.js` | Reads/writes to `localStorage`; returns `[value, setValue, isReady]` |
| `app/layout.js` | Root layout, sidebar nav (Dashboard / Alunos / Exercicios / Treinos) |
| `app/page.js` | Dashboard with stat cards and recent students |
| `app/alunos/page.js` | Students list + add student modal |
| `app/alunos/[id]/page.js` | Student profile: details, evolution notes, workout history |
| `app/exercicios/page.js` | Exercise library management |
| `app/treinos/page.js` | Workout builder: select student, pick exercises, set reps/sets, save |

## Data Storage Keys

- `fitpro:students` — `Student[]`
- `fitpro:exercises` — `Exercise[]`

## Store API (`useFitProStore`)

```javascript
addStudent({ name, age, goal })
addNote(studentId, { date, text })
addExercise({ name, muscleGroup })
addWorkout(studentId, { name, items: [{ exerciseId, name, sets, reps }] })
getStudentById(id)

// State
students, exercises, stats, isReady
```

## UI Conventions

- Primary color: **emerald** (buttons, focus rings, active nav)
- Cards: `rounded-md border border-zinc-200 bg-white p-4`
- Inputs: `rounded-md border border-zinc-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100`
- Modals: `fixed inset-0 z-50 grid place-items-center bg-zinc-950/50`
- Responsive: sidebar on `lg+`, top header on mobile

## What Does NOT Exist (don't add unless asked)

- Backend, API routes, database
- Authentication
- TypeScript
- Component library (shadcn, MUI, etc.)
- Dark mode
- Tests
