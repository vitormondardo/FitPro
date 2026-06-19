import { query } from '../db.js'

export async function listExercises(ownerId) {
  const { rows } = await query(
    `SELECT id, name, muscle_group AS "muscleGroup", description, created_at
       FROM exercises
      WHERE owner_id = $1
      ORDER BY name ASC`,
    [ownerId]
  )
  return rows
}

export async function createExercise(ownerId, { name, muscleGroup, description }) {
  const { rows } = await query(
    `INSERT INTO exercises (owner_id, name, muscle_group, description)
     VALUES ($1, $2, $3, NULLIF($4, ''))
     ON CONFLICT (owner_id, name) DO NOTHING
     RETURNING id, name, muscle_group AS "muscleGroup", description, created_at`,
    [ownerId, name, muscleGroup, description || '']
  )
  return rows[0] || null
}

export async function deleteExercise(ownerId, exerciseId) {
  const { rowCount } = await query(
    'DELETE FROM exercises WHERE id = $1 AND owner_id = $2',
    [exerciseId, ownerId]
  )
  return rowCount > 0
}
