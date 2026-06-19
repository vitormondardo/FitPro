# FitPro

Web application for personal trainers to manage gym students, exercise libraries, and workout programs.

---

## Overview

FitPro is a client-side MVP built for Brazilian personal trainers. It lets you register students, build a reusable exercise library, compose customized workout programs, and track each student's evolution over time — all without an account or a server.

All data is persisted in the browser's `localStorage`, so it survives page refreshes and is ready to use instantly.

---

## Features

| Module | What it does |
|---|---|
| **Dashboard** | Summary of total students, exercises, and workouts; recent students list; quick link to workout builder |
| **Students (Alunos)** | Register students with name, age, and goal; view individual profiles; track evolution notes |
| **Exercises (Exercicios)** | Maintain a reusable library of exercises categorized by muscle group |
| **Workouts (Treinos)** | Build workouts by picking a student, naming the session, and adding exercises with sets and reps |

### Student Profile
- Personal details: name, age, training goal
- Evolution notes with date and free text
- Full workout history with exercise breakdown (sets x reps)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 |
| Language | JavaScript (ES Modules) |
| State | React hooks (`useState`, custom hooks) |
| Persistence | Browser `localStorage` |
| Backend | None — fully client-side |

---

## Project Structure

```
fitPro/
├── app/
│   ├── layout.js              # Root layout with sidebar navigation
│   ├── page.js                # Dashboard
│   ├── globals.css            # Global Tailwind imports
│   ├── alunos/
│   │   ├── page.js            # Students list + add student modal
│   │   └── [id]/
│   │       └── page.js        # Individual student profile
│   ├── exercicios/
│   │   └── page.js            # Exercise library
│   └── treinos/
│       └── page.js            # Workout builder
├── lib/
│   ├── useFitProStore.js      # Central state and business logic
│   └── useLocalStorage.js     # localStorage abstraction hook
├── jsconfig.json              # Path alias: @/ → ./
├── next.config.mjs
├── postcss.config.mjs
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Architecture

### State Management

All application state lives in `lib/useFitProStore.js`, a custom React hook consumed by every page. It exposes:

```javascript
const {
  students,      // Student[]
  exercises,     // Exercise[]
  stats,         // { students, exercises, workouts }
  isReady,       // boolean — localStorage loaded
  addStudent,    // ({ name, age, goal }) => void
  addNote,       // (studentId, { date, text }) => void
  addExercise,   // ({ name, muscleGroup }) => void
  addWorkout,    // (studentId, { name, items }) => void
  getStudentById // (id) => Student | undefined
} = useFitProStore()
```

### Data Storage

Data is stored under two `localStorage` keys:

| Key | Content |
|---|---|
| `fitpro:students` | Array of student objects |
| `fitpro:exercises` | Array of exercise objects |

### Data Shapes

**Student**
```javascript
{
  id: "stu-{timestamp}-{hex}",
  name: string,
  age: number,
  goal: string,
  notes: [{ id, date, text }],
  workouts: [
    {
      id: "workout-{id}",
      name: string,
      date: "YYYY-MM-DD",
      items: [{ exerciseId, name, sets, reps }]
    }
  ]
}
```

**Exercise**
```javascript
{
  id: "ex-{timestamp}-{hex}",
  name: string,
  muscleGroup: string
}
```

### Data Flow

```
Form input
  → useState (component)
    → useFitProStore action
      → useLocalStorage setter
        → localStorage write
          → component re-render
```

---

## Routes

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/alunos` | Students list |
| `/alunos/[id]` | Student profile |
| `/exercicios` | Exercise library |
| `/treinos` | Workout builder |

---

## UI Design

**Color palette**

| Role | Color |
|---|---|
| Primary action | Emerald (`emerald-600`) |
| Student accents | Indigo (`indigo-600`) |
| Warning / highlight | Amber (`amber-*`) |
| Neutral base | Zinc (`zinc-50` → `zinc-950`) |

**Layout**

- Desktop: fixed sidebar (left) + main content area
- Mobile: top header with horizontal navigation links
- Breakpoint: `lg` (1024 px)

---

## Seed Data

The app ships with sample data so the UI is not empty on first load:

**Students**
- Ana Martins — 28 years old, goal: "Hipertrofia", 1 saved workout
- Bruno Lima — 35 years old, goal: "Emagrecimento"

**Exercises**
- Agachamento (Quadríceps)
- Supino (Peitoral)
- Remada (Costas)
- Prancha (Core)

---

## Limitations (MVP Scope)

- Data is stored per-browser and per-device — no sync between devices
- No user authentication or multi-trainer support
- Clearing browser data deletes all records
- No export or backup functionality
- No dark mode

---

## Roadmap (Suggested Next Steps)

- [ ] Backend API + database (e.g., Supabase) for multi-device persistence
- [ ] Authentication (trainer login)
- [ ] PDF export of student workout cards
- [ ] Progress charts for student evolution notes
- [ ] Exercise photos or video links
- [ ] Mobile-first PWA with offline support
