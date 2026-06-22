import { requireUser } from '@/lib/auth/session'
import { studentAccessSchema } from '@/lib/validation/schemas'
import { hashPassword } from '@/lib/auth/password'
import { setStudentAccess } from '@/lib/repositories/students'
import { ok, notFound, withErrorHandling } from '@/lib/api/response'

export const PUT = withErrorHandling(async (req, { params }) => {
  const user = await requireUser()
  const { id } = await params
  const body = studentAccessSchema.parse(await req.json())

  const passwordHash = await hashPassword(body.password)
  const updated = await setStudentAccess(user.id, id, { email: body.email, passwordHash })
  if (!updated) return notFound('Aluno não encontrado')

  return ok(updated)
})
