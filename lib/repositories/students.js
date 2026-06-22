import { query } from '../db.js'

export async function listStudents(ownerId) {
  const { rows } = await query(
    `SELECT s.id, s.name, s.age, s.goal, s.phone, s.email, s.created_at,
            (SELECT COUNT(*) FROM workouts w WHERE w.student_id = s.id) AS workout_count
       FROM students s
      WHERE s.owner_id = $1 AND s.is_active = TRUE
      ORDER BY s.created_at DESC`,
    [ownerId]
  )
  return rows
}

export async function getStudent(ownerId, studentId) {
  const { rows } = await query(
    `SELECT id, name, age, goal, phone, email, created_at
       FROM students
      WHERE id = $1 AND owner_id = $2
      LIMIT 1`,
    [studentId, ownerId]
  )
  return rows[0] || null
}

export async function createStudent(ownerId, { name, age, goal, phone, email, passwordHash }) {
  const { rows } = await query(
    `INSERT INTO students (owner_id, name, age, goal, phone, email, password_hash)
     VALUES ($1, $2, $3, $4, NULLIF($5, ''), NULLIF($6, ''), $7)
     RETURNING id, name, age, goal, phone, email, created_at`,
    [ownerId, name, age, goal, phone || '', email || '', passwordHash || null]
  )
  return rows[0]
}

/** Lookup used by the student blog login — not scoped to an owner. */
export async function findStudentByEmail(email) {
  const { rows } = await query(
    `SELECT id, owner_id, name, email, password_hash, is_active
       FROM students
      WHERE email = $1
      LIMIT 1`,
    [email]
  )
  return rows[0] || null
}

/** Lookup used to resolve a student's own session — not scoped to an owner. */
export async function findStudentById(id) {
  const { rows } = await query(
    `SELECT id, owner_id, name, email, is_active
       FROM students
      WHERE id = $1
      LIMIT 1`,
    [id]
  )
  return rows[0] || null
}

/** Trainer grants or resets a student's blog login. */
export async function setStudentAccess(ownerId, studentId, { email, passwordHash }) {
  const { rows } = await query(
    `UPDATE students SET email = $1, password_hash = $2
      WHERE id = $3 AND owner_id = $4
      RETURNING id, email`,
    [email, passwordHash, studentId, ownerId]
  )
  return rows[0] || null
}

export async function deleteStudent(ownerId, studentId) {
  const { rowCount } = await query(
    'DELETE FROM students WHERE id = $1 AND owner_id = $2',
    [studentId, ownerId]
  )
  return rowCount > 0
}

// ─── Notes ─────────────────────────────────────────────
export async function listStudentNotes(ownerId, studentId) {
  const { rows } = await query(
    `SELECT id, note_date AS date, text, created_at
       FROM student_notes
      WHERE student_id = $1 AND owner_id = $2
      ORDER BY note_date DESC, created_at DESC`,
    [studentId, ownerId]
  )
  return rows
}

export async function addStudentNote(ownerId, studentId, { date, text }) {
  const { rows } = await query(
    `INSERT INTO student_notes (owner_id, student_id, note_date, text)
     VALUES ($1, $2, $3, $4)
     RETURNING id, note_date AS date, text, created_at`,
    [ownerId, studentId, date, text]
  )
  return rows[0]
}
