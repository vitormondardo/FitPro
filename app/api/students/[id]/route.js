import { requireUser } from '@/lib/auth/session'
import { getStudent, deleteStudent } from '@/lib/repositories/students'
import { listStudentWorkouts } from '@/lib/repositories/workouts'
import { listStudentNotes } from '@/lib/repositories/students'
import { ok, notFound, noContent, withErrorHandling } from '@/lib/api/response'

export const GET = withErrorHandling(async (_req, { params }) => {
  const user = await requireUser()
  const { id } = await params
  const student = await getStudent(user.id, id)
  if (!student) return notFound('Aluno não encontrado')

  const [notes, workouts] = await Promise.all([
    listStudentNotes(user.id, id),
    listStudentWorkouts(user.id, id),
  ])
  return ok({ ...student, notes, workouts })
})

export const DELETE = withErrorHandling(async (_req, { params }) => {
  const user = await requireUser()
  const { id } = await params
  const removed = await deleteStudent(user.id, id)
  if (!removed) return notFound('Aluno não encontrado')
  return noContent()
})
