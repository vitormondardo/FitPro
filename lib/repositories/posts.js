import { query } from '../db.js'

export async function listPosts(ownerId) {
  const { rows } = await query(
    `SELECT p.id, p.caption, p.photo_data AS "photoData", p.photo_mime AS "photoMime", p.created_at,
            s.id AS student_id, s.name AS student_name
       FROM student_posts p
       JOIN students s ON s.id = p.student_id
      WHERE p.owner_id = $1
      ORDER BY p.created_at DESC
      LIMIT 200`,
    [ownerId]
  )
  return rows
}

export async function createPost(ownerId, studentId, { caption, photoData, photoMime }) {
  const { rows } = await query(
    `INSERT INTO student_posts (owner_id, student_id, caption, photo_data, photo_mime)
     VALUES ($1, $2, NULLIF($3, ''), $4, $5)
     RETURNING id, caption, photo_data AS "photoData", photo_mime AS "photoMime", created_at`,
    [ownerId, studentId, caption || '', photoData, photoMime]
  )
  return rows[0]
}
