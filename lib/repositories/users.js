import { query } from '../db.js'

export async function findUserByEmail(email) {
  const { rows } = await query(
    'SELECT id, email, password_hash, full_name, role, is_active FROM users WHERE email = $1 LIMIT 1',
    [email]
  )
  return rows[0] || null
}

export async function findUserById(id) {
  const { rows } = await query(
    'SELECT id, email, full_name, cref, role, is_active, created_at FROM users WHERE id = $1 LIMIT 1',
    [id]
  )
  return rows[0] || null
}

export async function createUser({ email, passwordHash, fullName, cref }) {
  const { rows } = await query(
    `INSERT INTO users (email, password_hash, full_name, cref)
     VALUES ($1, $2, $3, NULLIF($4, ''))
     RETURNING id, email, full_name, role, created_at`,
    [email, passwordHash, fullName, cref || '']
  )
  return rows[0]
}

export async function touchLastLogin(userId) {
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [userId])
}

// ─── Refresh tokens ────────────────────────────────────
export async function storeRefreshToken({ userId, tokenHash, userAgent, ip, expiresAt }) {
  const { rows } = await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, tokenHash, userAgent || null, ip || null, expiresAt]
  )
  return rows[0].id
}

export async function findRefreshToken(tokenHash) {
  const { rows } = await query(
    `SELECT id, user_id, expires_at, revoked_at
       FROM refresh_tokens
      WHERE token_hash = $1
      LIMIT 1`,
    [tokenHash]
  )
  return rows[0] || null
}

export async function revokeRefreshToken(tokenId, replacedById = null) {
  await query(
    'UPDATE refresh_tokens SET revoked_at = NOW(), replaced_by = $2 WHERE id = $1',
    [tokenId, replacedById]
  )
}

export async function revokeAllUserTokens(userId) {
  await query(
    'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
    [userId]
  )
}
