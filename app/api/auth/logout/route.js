import { cookies } from 'next/headers'
import { clearAuthCookies, REFRESH_COOKIE } from '@/lib/auth/session'
import { hashRefreshToken, verifyRefreshToken } from '@/lib/auth/jwt'
import { findRefreshToken, revokeRefreshToken } from '@/lib/repositories/users'
import { ok, withErrorHandling } from '@/lib/api/response'

async function handler() {
  const store = await cookies()
  const refresh = store.get(REFRESH_COOKIE)?.value

  if (refresh && verifyRefreshToken(refresh)) {
    const found = await findRefreshToken(hashRefreshToken(refresh))
    if (found && !found.revoked_at) {
      await revokeRefreshToken(found.id)
    }
  }
  await clearAuthCookies()
  return ok({ success: true })
}

export const POST = withErrorHandling(handler)
