import { requireUser } from '@/lib/auth/session'
import { studentSchema } from '@/lib/validation/schemas'
import { listStudents, createStudent } from '@/lib/repositories/students'
import { ok, created, withErrorHandling } from '@/lib/api/response'

export const GET = withErrorHandling(async () => {
  const user = await requireUser()
  const students = await listStudents(user.id)
  return ok(students)
})

export const POST = withErrorHandling(async (req) => {
  const user = await requireUser()
  const body = studentSchema.parse(await req.json())
  const student = await createStudent(user.id, body)
  return created(student)
})
