const { Client } = require('pg');
const { databaseUrl } = require('../server/src/config/env');

// Optional hosting bootstrap: connect to the maintenance database, never drop data.
const connection = new URL(databaseUrl);
connection.pathname = '/postgres';
const client = new Client({
  connectionString: connection.toString(),
  connectionTimeoutMillis: 10000,
});

async function createDatabase() {
  await client.connect();
  const { rowCount } = await client.query(
    'SELECT 1 FROM pg_database WHERE datname=$1',
    ['sweety_db'],
  );
  if (!rowCount) {
    try {
      await client.query('CREATE DATABASE sweety_db');
    } catch (error) {
      if (error.code !== '42P04') throw error;
    }
  }
  console.log('Dedicated sweety_db database is ready.');
}

createDatabase()
  .catch((error) => {
    console.error(
      `Could not prepare the hosted database (${error.code || error.name}). Check connection availability and database creation permission.`,
    );
    process.exitCode = 1;
  })
  .finally(() => client.end());
