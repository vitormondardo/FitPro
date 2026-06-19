import { Pool } from 'pg'

// Reuse the connection pool across hot reloads in development
const globalForPg = globalThis

if (!globalForPg._pgPool) {
  globalForPg._pgPool = new Pool({
    host:     process.env.PGHOST     || 'localhost',
    port:     parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE || 'fitpro',
    user:     process.env.PGUSER     || 'postgres',
    password: process.env.PGPASSWORD,
    max: 10,                  // max connections in pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  })

  globalForPg._pgPool.on('error', (err) => {
    console.error('PostgreSQL pool error:', err)
  })
}

const pool = globalForPg._pgPool

/**
 * Run a single query. Automatically acquires and releases a client.
 * @param {string} text  SQL string with $1, $2 … placeholders
 * @param {any[]}  params  Parameter values
 */
export async function query(text, params) {
  const start = Date.now()
  const result = await pool.query(text, params)
  const duration = Date.now() - start
  if (process.env.NODE_ENV === 'development') {
    console.log('[db]', { text, duration, rows: result.rowCount })
  }
  return result
}

/**
 * Acquire a client for transactions.
 * Remember to call client.release() when done.
 */
export async function getClient() {
  return pool.connect()
}

export default pool
