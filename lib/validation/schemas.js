import { z } from 'zod'

// ─── Auth ──────────────────────────────────────────────
export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email:    z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128)
            .regex(/[a-z]/, 'Deve conter letra minúscula')
            .regex(/[A-Z]/, 'Deve conter letra maiúscula')
            .regex(/[0-9]/, 'Deve conter número'),
  cref:     z.string().trim().max(20).optional().or(z.literal('')),
})

export const loginSchema = z.object({
  email:    z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
})

// ─── Students ──────────────────────────────────────────
export const studentSchema = z.object({
  name:     z.string().trim().min(2).max(150),
  age:      z.coerce.number().int().min(1).max(119),
  goal:     z.string().trim().min(1).max(1000),
  phone:    z.string().trim().max(20).optional().or(z.literal('')),
  email:    z.string().trim().toLowerCase().email().max(254).optional().or(z.literal('')),
  password: z.string().min(8).max(128)
            .regex(/[a-z]/, 'Deve conter letra minúscula')
            .regex(/[A-Z]/, 'Deve conter letra maiúscula')
            .regex(/[0-9]/, 'Deve conter número')
            .optional().or(z.literal('')),
}).refine(d => !d.password || d.email, {
  message: 'Informe um e-mail para criar acesso ao blog',
  path: ['email'],
})

export const noteSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  text: z.string().trim().min(1).max(2000),
})

/** Trainer grants/resets a student's blog login. */
export const studentAccessSchema = z.object({
  email:    z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128)
            .regex(/[a-z]/, 'Deve conter letra minúscula')
            .regex(/[A-Z]/, 'Deve conter letra maiúscula')
            .regex(/[0-9]/, 'Deve conter número'),
})

// ─── Blog ──────────────────────────────────────────────
export const blogPostSchema = z.object({
  caption:   z.string().trim().max(500).optional().or(z.literal('')),
  photoMime: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  photoData: z.string().min(1).max(7_000_000),
})

// ─── Exercises ─────────────────────────────────────────
export const exerciseSchema = z.object({
  name:        z.string().trim().min(2).max(150),
  muscleGroup: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
})

// ─── Workouts ──────────────────────────────────────────
export const workoutSchema = z.object({
  studentId: z.string().uuid(),
  name:      z.string().trim().min(2).max(200),
  date:      z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes:     z.string().trim().max(2000).optional().or(z.literal('')),
  items: z.array(z.object({
    exerciseId:   z.string().uuid(),
    sets:         z.coerce.number().int().min(1).max(99),
    reps:         z.coerce.number().int().min(1).max(999),
    restSeconds:  z.coerce.number().int().min(0).max(600).optional(),
  })).min(1).max(50),
})
