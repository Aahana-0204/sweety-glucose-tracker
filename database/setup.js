const fs = require('node:fs');
const path = require('node:path');
const pool = require('../server/src/config/db');
async function setup() {
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  console.log('Schema applied without deleting existing data.');
}
setup()
  .catch(() => {
    console.error('Schema setup failed. Check database configuration.');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
