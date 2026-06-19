import { registerSchema } from '@/lib/validation/schemas'
import { hashPassword } from '@/lib/auth/password'
import { signAccessToken, signRefreshToken, hashRefreshToken, TOKEN_TTL } from '@/lib/auth/jwt'
import { setAuthCookies } from '@/lib/auth/session'
import {
  createUser, findUserByEmail, storeRefreshToken, touchLastLogin,
} from '@/lib/repositories/users'
import { ok, conflict, withErrorHandling, badRequest } from '@/lib/api/response'
import { rateLimit, clientIp } from '@/lib/api/rate-limit'

async function handler(req) {
  const ip = clientIp(req)
  const limit = rateLimit({ key: `register:${ip}`, max: 5, windowMs: 60_000 })
  if (!limit.allowed) return badRequest('Muitas tentativas. Tente novamente em instantes.')

  const body = await req.json().catch(() => null)
  const data = registerSchema.parse(body)

  const existing = await findUserByEmail(data.email)
  if (existing) return conflict('E-mail já cadastrado')

  const passwordHash = await hashPassword(data.password)
  const user = await createUser({
    email:        data.email,
    passwordHash,
    fullName:     data.fullName,
    cref:         data.cref,
  })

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
