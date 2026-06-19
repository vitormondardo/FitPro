import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  || ''
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || ''

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in production')
  }
  console.warn('[auth] JWT secrets missing — using dev fallback. DO NOT use in production.')
}

const ACCESS_TTL  = '15m'        // short-lived access token
const REFRESH_TTL = '7d'         // long-lived refresh token

export function signAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET || 'dev-access', {
    expiresIn: ACCESS_TTL,
    issuer: 'fitpro',
  })
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET || 'dev-refresh', {
    expiresIn: REFRESH_TTL,
    issuer: 'fitpro',
  })
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, ACCESS_SECRET || 'dev-access', { issuer: 'fitpro' })
  } catch {
    return null
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, REFRESH_SECRET || 'dev-refresh', { issuer: 'fitpro' })
  } catch {
    return null
  }
}

/** SHA-256 hash of a raw refresh token — stored in DB instead of the token itself */
export function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export const TOKEN_TTL = {
  ACCESS_MS:  15 * 60 * 1000,
  REFRESH_MS: 7  * 24 * 60 * 60 * 1000,
}
