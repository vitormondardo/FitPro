import { cookies } from 'next/headers'
import { verifyAccessToken } from './jwt.js'

export const ACCESS_COOKIE  = 'fitpro_access'
export const REFRESH_COOKIE = 'fitpro_refresh'

const isProd = process.env.NODE_ENV === 'production'

const baseCookieOptions = {
  httpOnly: true,
  secure:   isProd,
  sameSite: 'lax',
  path:     '/',
}

export async function setAuthCookies(accessToken, refreshToken) {
  const store = await cookies()
  store.set(ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions,
    maxAge: 15 * 60,             // 15 min
  })
  store.set(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60,    // 7 days
  })
}

export async function clearAuthCookies() {
  const store = await cookies()
  store.delete(ACCESS_COOKIE)
  store.delete(REFRESH_COOKIE)
}

/**
 * Resolve the authenticated user from the access cookie.
 * Returns { id, email, role } or null.
 */
export async function getSessionUser() {
  const store = await cookies()
  const token = store.get(ACCESS_COOKIE)?.value
  if (!token) return null

  const payload = verifyAccessToken(token)
  if (!payload?.sub) return null

  return {
    id:    payload.sub,
    email: payload.email,
    role:  payload.role,
  }
}

/** Throws a 401-shaped error if no session. Useful inside Route Handlers. */
export async function requireUser() {
  const user = await getSessionUser()
  if (!user) {
    const err = new Error('Unauthorized')
    err.status = 401
    throw err
  }
  return user
}
