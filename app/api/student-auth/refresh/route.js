import { cookies } from 'next/headers'
import { STUDENT_REFRESH_COOKIE, setStudentAuthCookies, clearStudentAuthCookies } from '@/lib/auth/studentSession'
import {
  verifyRefreshToken, signAccessToken, signRefreshToken,
  hashRefreshToken, TOKEN_TTL,
} from '@/lib/auth/jwt'
import {
  findStudentRefreshToken, revokeStudentRefreshToken, storeStudentRefreshToken,
  revokeAllStudentTokens,
} from '@/lib/repositories/studentTokens'
import { findStudentById } from '@/lib/repositories/students'
import { ok, unauthorized, withErrorHandling } from '@/lib/api/response'
import { clientIp } from '@/lib/api/rate-limit'

async function handler(req) {
  const store = await cookies()
  const refresh = store.get(STUDENT_REFRESH_COOKIE)?.value
  if (!refresh) return unauthorized('Sessão expirada')

  const payload = verifyRefreshToken(refresh)
  if (!payload?.sub || payload.typ !== 'student') {
    await clearStudentAuthCookies()
    return unauthorized('Sessão inválida')
  }

  const found = await findStudentRefreshToken(hashRefreshToken(refresh))
  if (!found) {
    // Token not in DB → possible theft; revoke everything for safety
    await revokeAllStudentTokens(payload.sub)
    await clearStudentAuthCookies()
    return unauthorized('Sessão inválida')
  }
  if (found.revoked_at || new Date(found.expires_at) < new Date()) {
    await clearStudentAuthCookies()
    return unauthorized('Sessão expirada')
  }

  const student = await findStudentById(payload.sub)
  if (!student || !student.is_active) {
    await clearStudentAuthCookies()
    return unauthorized('Aluno inativo')
  }

  // Rotate
  const newAccess = signAccessToken({
    sub: student.id, ownerId: student.owner_id, email: student.email, name: student.name, typ: 'student',
  })
  const newRefresh = signRefreshToken({ sub: student.id, typ: 'student' })
  const newId = await storeStudentRefreshToken({
    studentId: student.id,
    tokenHash: hashRefreshToken(newRefresh),
    userAgent: req.headers.get('user-agent') || '',
    ip:        clientIp(req),
    expiresAt: new Date(Date.now() + TOKEN_TTL.REFRESH_MS),
  })
  await revokeStudentRefreshToken(found.id, newId)
  await setStudentAuthCookies(newAccess, newRefresh)

  return ok({ refreshed: true })
}

export const POST = withErrorHandling(handler)
