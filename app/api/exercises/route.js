import { requireUser } from '@/lib/auth/session'
import { exerciseSchema } from '@/lib/validation/schemas'
import { listExercises, createExercise } from '@/lib/repositories/exercises'
import { ok, created, conflict, withErrorHandling } from '@/lib/api/response'

export const GET = withErrorHandling(async () => {
  const user = await requireUser()
  return ok(await listExercises(user.id))
})

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser()
  const body = exerciseSchema.parse(await req.json())
  const exercise = await createExercise(user.id, body)
  if (!exercise) return conflict('Exercício já existe na sua biblioteca')
  return created(exercise)
})
