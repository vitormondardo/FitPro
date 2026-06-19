import { requireUser } from '@/lib/auth/session'
import { workoutSchema } from '@/lib/validation/schemas'
import { createWorkout } from '@/lib/repositories/workouts'
import { created, withErrorHandling } from '@/lib/api/response'

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser()
  const body = workoutSchema.parse(await req.json())
  const workout = await createWorkout(user.id, body)
  return created(workout)
})
