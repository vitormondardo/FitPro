import { cookies } from 'next/headers'
import { verifyAccessToken } from './jwt.js'

export const STUDENT_ACCESS_COOKIE  = 'fitpro_student_access'
export const STUDENT_REFRESH_COOKIE = 'fitpro_student_refresh'

const isProd = process.env.NODE_ENV === 'production'

const baseCookieOptions = {
  httpOnly: true,
  secure:   isProd,
  sameSite: 'lax',
  path:     '/',
}

export async function setStudentAuthCookies(accessToken, refreshToken) {
  const store = await cookies()
  store.set(STUDENT_ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions,
    maxAge: 15 * 60,             // 15 min
  })
  store.set(STUDENT_REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60,    // 7 days
  })
}

export async function clearStudentAuthCookies() {
  const store = await cookies()
  store.delete(STUDENT_ACCESS_COOKIE)
  store.delete(STUDENT_REFRESH_COOKIE)
}

/**
 * Resolve the authenticated student from the access cookie.
 * Returns { id, ownerId, email, name } or null.
 */
export async function getSessionStudent() {
  const store = await cookies()
  const token = store.get(STUDENT_ACCESS_COOKIE)?.value
  if (!token) return null

  const payload = verifyAccessToken(token)
  if (!payload?.sub || payload.typ !== 'student') return null

  return {
    id:      payload.sub,
    ownerId: payload.ownerId,
    email:   payload.email,
    name:    payload.name,
  }
}

/** Throws a 401-shaped error if no session. Useful inside Route Handlers. */
export async function requireStudent() {
  const student = await getSessionStudent()
  if (!student) {
    const err = new Error('Unauthorized')
    err.status = 401
    throw err
  }
  return student
}
