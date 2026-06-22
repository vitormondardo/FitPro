import { cookies } from 'next/headers'
import { clearStudentAuthCookies, STUDENT_REFRESH_COOKIE } from '@/lib/auth/studentSession'
import { hashRefreshToken, verifyRefreshToken } from '@/lib/auth/jwt'
import { findStudentRefreshToken, revokeStudentRefreshToken } from '@/lib/repositories/studentTokens'
import { ok, withErrorHandling } from '@/lib/api/response'

async function handler() {
  const store = await cookies()
  const refresh = store.get(STUDENT_REFRESH_COOKIE)?.value

  if (refresh && verifyRefreshToken(refresh)) {
    const found = await findStudentRefreshToken(hashRefreshToken(refresh))
    if (found && !found.revoked_at) {
      await revokeStudentRefreshToken(found.id)
    }
  }
  await clearStudentAuthCookies()
  return ok({ success: true })
}

export const POST = withErrorHandling(handler)
