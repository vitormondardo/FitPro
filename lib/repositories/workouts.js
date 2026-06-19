import { query, getClient } from '../db.js'

export async function listStudentWorkouts(ownerId, studentId) {
  const { rows } = await query(
    `SELECT w.id, w.name, w.workout_date AS date, w.notes, w.created_at,
       COALESCE(json_agg(
         json_build_object(
           'id',         wi.id,
           'exerciseId', wi.exercise_id,
           'name',       e.name,
           'sets',       wi.sets,
           'reps',       wi.reps,
           'restSeconds',wi.rest_seconds,
           'position',   wi.position
         ) ORDER BY wi.position
       ) FILTER (WHERE wi.id IS NOT NULL), '[]') AS items
       FROM workouts w
  LEFT JOIN workout_items wi ON wi.workout_id = w.id
  LEFT JOIN exercises     e  ON e.id = wi.exercise_id
      WHERE w.student_id = $1 AND w.owner_id = $2
   GROUP BY w.id
   ORDER BY w.workout_date DESC, w.created_at DESC`,
    [studentId, ownerId]
  )
  return rows
}

export async function createWorkout(ownerId, { studentId, name, date, notes, items }) {
  const client = await getClient()
  try {
    await client.query('BEGIN')

    const owns = await client.query(
      'SELECT 1 FROM students WHERE id = $1 AND owner_id = $2',
      [studentId, ownerId]
    )
    if (owns.rowCount === 0) {
      throw Object.assign(new Error('Aluno não encontrado'), { status: 404 })
    }

    const ids = items.map(i => i.exerciseId)
    const exCheck = await client.query(
      'SELECT id FROM exercises WHERE owner_id = $1 AND id = ANY($2::uuid[])',
      [ownerId, ids]
    )
    if (exCheck.rowCount !== ids.length) {
      throw Object.assign(new Error('Exercício inválido'), { status: 400 })
    }

    const w = await client.query(
      `INSERT INTO workouts (owner_id, student_id, name, workout_date, notes)
       VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), NULLIF($5, ''))
       RETURNING id, name, workout_date AS date, notes, created_at`,
      [ownerId, studentId, name, date || null, notes || '']
    )
    const workout = w.rows[0]

    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      await client.query(
        `INSERT INTO workout_items (workout_id, exercise_id, sets, reps, rest_seconds, position)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [workout.id, it.exerciseId, it.sets, it.reps, it.restSeconds || null, i]
      )
    }

    await client.query('COMMIT')
    workout.items = items
    return workout
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function getOwnerStats(ownerId) {
  const { rows } = await query(
    `SELECT
        (SELECT COUNT(*) FROM students  WHERE owner_id = $1 AND is_active = TRUE) AS students,
        (SELECT COUNT(*) FROM exercises WHERE owner_id = $1)                       AS exercises,
        (SELECT COUNT(*) FROM workouts  WHERE owner_id = $1)                       AS workouts`,
    [ownerId]
  )
  const r = rows[0]
  return {
    students:  Number(r.students),
    exercises: Number(r.exercises),
    workouts:  Number(r.workouts),
  }
}
