import { query } from '../db.js'

export async function storeStudentRefreshToken({ studentId, tokenHash, userAgent, ip, expiresAt }) {
  const { rows } = await query(
    `INSERT INTO student_refresh_tokens (student_id, token_hash, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [studentId, tokenHash, userAgent || null, ip || null, expiresAt]
  )
  return rows[0].id
}

export async function findStudentRefreshToken(tokenHash) {
  const { rows } = await query(
    `SELECT id, student_id, expires_at, revoked_at
       FROM student_refresh_tokens
      WHERE token_hash = $1
      LIMIT 1`,
    [tokenHash]
  )
  return rows[0] || null
}

export async function revokeStudentRefreshToken(tokenId, replacedById = null) {
  await query(
    'UPDATE student_refresh_tokens SET revoked_at = NOW(), replaced_by = $2 WHERE id = $1',
    [tokenId, replacedById]
  )
}

export async function revokeAllStudentTokens(studentId) {
  await query(
    'UPDATE student_refresh_tokens SET revoked_at = NOW() WHERE student_id = $1 AND revoked_at IS NULL',
    [studentId]
  )
}
