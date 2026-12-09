const { Pool, types } = require('pg');
const config = require('./env');
// Keep PostgreSQL DATE values as calendar strings, never local-midnight JS Dates.
types.setTypeParser(1082, (value) => value);
const pool = new Pool({ connectionString: config.databaseUrl, max: 10 });
pool.on('error', () => console.error('Unexpected database connection error.'));
module.exports = pool;
