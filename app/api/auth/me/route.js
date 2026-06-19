import { requireUser } from '@/lib/auth/session'
import { findUserById } from '@/lib/repositories/users'
import { ok, withErrorHandling, notFound } from '@/lib/api/response'

async function handler() {
  const session = await requireUser()
  const user = await findUserById(session.id)
  if (!user) return notFound('Usuário não encontrado')
  return ok({
    user: {
      id:       user.id,
      email:    user.email,
      fullName: user.full_name,
      cref:     user.cref,
      role:     user.role,
    },
  })
}

export const GET = withErrorHandling(handler)
