// ============================================================================
// PostgreSQL Database Connection Pool
// ============================================================================
// Uses the `pg` package (node-postgres) to create a connection pool.
// The pool efficiently manages multiple database connections and reuses them
// across requests, avoiding the overhead of opening a new connection per query.
//
// Usage in repositories:
//   const { query } = require('../config/database');
//   const result = await query('SELECT * FROM products WHERE id = $1', [id]);
//   console.log(result.rows);
// ============================================================================

const { Pool } = require('pg');
const env = require('./environment');

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
});

/**
 * Execute a SQL query using the connection pool.
 *
 * This is a convenience wrapper around pool.query(). It provides a single
 * point for all database queries, making it easy to add logging, metrics,
 * or query instrumentation in the future.
 *
 * @param {string} text   - SQL query string with $1, $2, ... placeholders
 * @param {Array}  params - Parameter values for the query placeholders
 * @returns {Promise<import('pg').QueryResult>} - PostgreSQL query result
 *
 * @example
 *   const result = await query('SELECT * FROM users WHERE email = $1', ['john@example.com']);
 *   const user = result.rows[0];
 */
const query = (text, params) => {
  return pool.query(text, params);
};

/**
 * Test the database connection at startup.
 * Acquires a client from the pool, runs a simple query, and releases it.
 * If the connection fails, the server will exit with a non-zero code.
 */
async function connectDatabase() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() AS server_time');
    console.log(`✅ PostgreSQL connected | Server time: ${result.rows[0].server_time}`);
    client.release();
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
    process.exit(1);
  }
}

module.exports = { pool, query, connectDatabase };
