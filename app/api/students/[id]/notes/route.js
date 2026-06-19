import { requireUser } from '@/lib/auth/session'
import { noteSchema } from '@/lib/validation/schemas'
import { addStudentNote, getStudent } from '@/lib/repositories/students'
import { created, notFound, withErrorHandling } from '@/lib/api/response'

export const POST = withErrorHandling(async (req, { params }) => {
  const user = await requireUser()
  const { id } = await params

  const owns = await getStudent(user.id, id)
  if (!owns) return notFound('Aluno não encontrado')

  const body = noteSchema.parse(await req.json())
  const note = await addStudentNote(user.id, id, body)
  return created(note)
})
