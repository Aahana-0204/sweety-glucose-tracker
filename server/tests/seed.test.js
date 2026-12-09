process.env.NODE_ENV = 'test';
const fs = require('node:fs');
const path = require('node:path');
const pool = require('../src/config/db');
const config = require('../src/config/env');
const seed = require('../../database/seed');

beforeAll(async () => {
  if (new URL(config.databaseUrl).pathname !== '/sweety_test_db')
    throw new Error('Seed tests only run against sweety_test_db.');
  await pool.query(
    fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'),
  );
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
});
afterAll(() => pool.end());

test('creates a complete synthetic journal only for a new demo account', async () => {
  expect(await seed(pool, '2024-03-15')).toBe(true);
  const { rows } = await pool.query(
    'SELECT reading_date::text, COUNT(*)::int AS count FROM readings GROUP BY reading_date ORDER BY reading_date',
  );
  expect(rows[0].reading_date).toBe('2024-02-01');
  expect(rows.at(-1)).toEqual({ reading_date: '2024-03-15', count: 2 });
  expect(rows.slice(0, -1).every((row) => row.count === 4)).toBe(true);
});

test('repeated seed and deploy preserve edits, deletions and new empty days', async () => {
  const { rows: users } = await pool.query(
    "SELECT id,password_hash FROM users WHERE email='demo@sweety.local'",
  );
  const { rows: entries } = await pool.query(
    'SELECT id FROM readings ORDER BY id LIMIT 2',
  );
  await pool.query('UPDATE readings SET glucose_value=222 WHERE id=$1', [
    entries[0].id,
  ]);
  await pool.query('DELETE FROM readings WHERE id=$1', [entries[1].id]);
  const before = (await pool.query('SELECT * FROM readings ORDER BY id')).rows;
  expect(await seed(pool, '2024-04-01')).toBe(false);
  expect((await pool.query('SELECT * FROM readings ORDER BY id')).rows).toEqual(
    before,
  );
  expect(
    (
      await pool.query('SELECT password_hash FROM users WHERE id=$1', [
        users[0].id,
      ])
    ).rows[0].password_hash,
  ).toBe(users[0].password_hash);
});
