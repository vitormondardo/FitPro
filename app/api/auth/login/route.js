import { loginSchema } from '@/lib/validation/schemas'
import { verifyPassword } from '@/lib/auth/password'
import { signAccessToken, signRefreshToken, hashRefreshToken, TOKEN_TTL } from '@/lib/auth/jwt'
import { setAuthCookies } from '@/lib/auth/session'
import { findUserByEmail, storeRefreshToken, touchLastLogin } from '@/lib/repositories/users'
import { ok, unauthorized, withErrorHandling, badRequest } from '@/lib/api/response'
import { rateLimit, clientIp } from '@/lib/api/rate-limit'

async function handler(req) {
  const ip = clientIp(req)
  const limit = rateLimit({ key: `login:${ip}`, max: 10, windowMs: 60_000 })
  if (!limit.allowed) return badRequest('Muitas tentativas. Tente novamente em instantes.')

  const body = await req.json().catch(() => null)
  const { email, password } = loginSchema.parse(body)

  const user = await findUserByEmail(email)
  // Always run a verify to keep response timing similar whether or not the user exists
  const ok1 = user
    ? await verifyPassword(password, user.password_hash)
    : await verifyPassword(password, '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalid')

  if (!user || !ok1 || !user.is_active) return unauthorized('Credenciais inválidas')

  const access  = signAccessToken({ sub: user.id, email: user.email, role: user.role })
  const refresh = signRefreshToken({ sub: user.id })
  await storeRefreshToken({
    userId:    user.id,
    tokenHash: hashRefreshToken(refresh),
    userAgent: req.headers.get('user-agent') || '',
    ip,
    expiresAt: new Date(Date.now() + TOKEN_TTL.REFRESH_MS),
  })
  await touchLastLogin(user.id)
  await setAuthCookies(access, refresh)

  return ok({
    user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
  })
}

export const POST = withErrorHandling(handler)
