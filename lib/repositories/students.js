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

export async function createStudent(ownerId, { name, age, goal, phone, email }) {
  const { rows } = await query(
    `INSERT INTO students (owner_id, name, age, goal, phone, email)
     VALUES ($1, $2, $3, $4, NULLIF($5, ''), NULLIF($6, ''))
     RETURNING id, name, age, goal, phone, email, created_at`,
    [ownerId, name, age, goal, phone || '', email || '']
  )
  return rows[0]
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
