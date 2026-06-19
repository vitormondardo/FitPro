import { cookies } from 'next/headers'
import { REFRESH_COOKIE, setAuthCookies, clearAuthCookies } from '@/lib/auth/session'
import {
  verifyRefreshToken, signAccessToken, signRefreshToken,
  hashRefreshToken, TOKEN_TTL,
} from '@/lib/auth/jwt'
import {
  findRefreshToken, revokeRefreshToken, storeRefreshToken,
  revokeAllUserTokens, findUserById,
} from '@/lib/repositories/users'
import { ok, unauthorized, withErrorHandling } from '@/lib/api/response'
import { clientIp } from '@/lib/api/rate-limit'

async function handler(req) {
  const store = await cookies()
  const refresh = store.get(REFRESH_COOKIE)?.value
  if (!refresh) return unauthorized('Sessão expirada')

  const payload = verifyRefreshToken(refresh)
  if (!payload?.sub) {
    await clearAuthCookies()
    return unauthorized('Sessão inválida')
  }

  const found = await findRefreshToken(hashRefreshToken(refresh))
  if (!found) {
    // Token not in DB → possible theft; revoke everything for safety
    await revokeAllUserTokens(payload.sub)
    await clearAuthCookies()
    return unauthorized('Sessão inválida')
  }
  if (found.revoked_at || new Date(found.expires_at) < new Date()) {
    await clearAuthCookies()
    return unauthorized('Sessão expirada')
  }

  const user = await findUserById(payload.sub)
  if (!user || !user.is_active) {
    await clearAuthCookies()
    return unauthorized('Usuário inativo')
  }

  // Rotate
  const newAccess  = signAccessToken({ sub: user.id, email: user.email, role: user.role })
  const newRefresh = signRefreshToken({ sub: user.id })
  const newId = await storeRefreshToken({
    userId:    user.id,
    tokenHash: hashRefreshToken(newRefresh),
    userAgent: req.headers.get('user-agent') || '',
    ip:        clientIp(req),
    expiresAt: new Date(Date.now() + TOKEN_TTL.REFRESH_MS),
  })
  await revokeRefreshToken(found.id, newId)
  await setAuthCookies(newAccess, newRefresh)

  return ok({ refreshed: true })
}

export const POST = withErrorHandling(handler)
