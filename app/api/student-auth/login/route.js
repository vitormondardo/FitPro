import { loginSchema } from '@/lib/validation/schemas'
import { verifyPassword } from '@/lib/auth/password'
import { signAccessToken, signRefreshToken, hashRefreshToken, TOKEN_TTL } from '@/lib/auth/jwt'
import { setStudentAuthCookies } from '@/lib/auth/studentSession'
import { findStudentByEmail } from '@/lib/repositories/students'
import { storeStudentRefreshToken } from '@/lib/repositories/studentTokens'
import { ok, unauthorized, withErrorHandling, badRequest } from '@/lib/api/response'
import { rateLimit, clientIp } from '@/lib/api/rate-limit'

async function handler(req) {
  const ip = clientIp(req)
  const limit = rateLimit({ key: `student-login:${ip}`, max: 10, windowMs: 60_000 })
  if (!limit.allowed) return badRequest('Muitas tentativas. Tente novamente em instantes.')

  const body = await req.json().catch(() => null)
  const { email, password } = loginSchema.parse(body)

  const student = await findStudentByEmail(email)
  // Always run a verify to keep response timing similar whether or not the student exists
  const ok1 = student?.password_hash
    ? await verifyPassword(password, student.password_hash)
    : await verifyPassword(password, '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalid')

  if (!student || !ok1 || !student.is_active || !student.password_hash) {
    return unauthorized('Credenciais inválidas')
  }

  const access = signAccessToken({
    sub: student.id, ownerId: student.owner_id, email: student.email, name: student.name, typ: 'student',
  })
  const refresh = signRefreshToken({ sub: student.id, typ: 'student' })
  await storeStudentRefreshToken({
    studentId: student.id,
    tokenHash: hashRefreshToken(refresh),
    userAgent: req.headers.get('user-agent') || '',
    ip,
    expiresAt: new Date(Date.now() + TOKEN_TTL.REFRESH_MS),
  })
  await setStudentAuthCookies(access, refresh)

  return ok({
    student: { id: student.id, name: student.name, email: student.email },
  })
}

export const POST = withErrorHandling(handler)
