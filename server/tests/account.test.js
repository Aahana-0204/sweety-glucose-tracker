process.env.NODE_ENV = 'test';
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('../src/config/db');
const config = require('../src/config/env');
const app = require('../src/app');
const origin = 'http://localhost:5173';
const password = 'AccountTest123!';
let owner, stale, ownerId;
const changes = (overrides = {}) => ({
  name: 'Updated Owner',
  email: 'changed@example.com',
  current_password: password,
  ...overrides,
});
const patch = (agent, body) =>
  agent.patch('/api/auth/me').set('Origin', origin).send(body);
beforeAll(async () => {
  if (new URL(config.databaseUrl).pathname !== '/sweety_test_db')
    throw new Error('Account tests only run against sweety_test_db.');
  await pool.query(
    fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'),
  );
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
  owner = request.agent(app);
  stale = request.agent(app);
  const created = await owner
    .post('/api/auth/register')
    .set('Origin', origin)
    .send({ name: 'Owner', email: 'owner@example.com', password });
  ownerId = created.body.data.id;
  await stale
    .post('/api/auth/login')
    .set('Origin', origin)
    .send({ email: 'owner@example.com', password });
  await request(app)
    .post('/api/auth/register')
    .set('Origin', origin)
    .send({ name: 'Other', email: 'other@example.com', password });
});
afterAll(() => pool.end());

test('requires a session and trusted origin', async () => {
  expect((await patch(request(app), changes())).status).toBe(401);
  expect(
    (
      await owner
        .patch('/api/auth/me')
        .set('Origin', 'https://untrusted.example')
        .send(changes())
    ).status,
  ).toBe(403);
});
test.each([
  { name: '' },
  { email: 'bad-email' },
  { current_password: '' },
  { new_password: 'short' },
  { new_password: 'é'.repeat(37) },
  { new_password: 12345678 },
])('validates account changes before saving %#', async (override) => {
  expect((await patch(owner, changes(override))).status).toBe(400);
});
test('wrong current password cannot change any profile field', async () => {
  expect(
    (await patch(owner, changes({ current_password: 'WrongPassword123!' })))
      .status,
  ).toBe(403);
  expect((await owner.get('/api/auth/me')).body.data.email).toBe(
    'owner@example.com',
  );
});
test('saves normalized identity with real timestamps and preserves owned readings', async () => {
  await pool.query(
    'INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4)',
    [ownerId, '2024-01-01', 'morning_fasting', 123],
  );
  const result = await patch(
    owner,
    changes({ email: ' CHANGED@EXAMPLE.COM ', user_id: ownerId + 1 }),
  );
  expect(result.status).toBe(200);
  expect(result.body.data).toMatchObject({
    id: ownerId,
    name: 'Updated Owner',
    email: 'changed@example.com',
  });
  expect(result.body.data.created_at).toBeTruthy();
  expect(result.body.data.updated_at).toBeTruthy();
  expect(result.body.data.password_hash).toBeUndefined();
  expect(result.body.data.session_version).toBeUndefined();
  expect(
    (await owner.get('/api/readings')).body.data.readings[0].glucose_value,
  ).toBe(123);
  expect(
    (
      await pool.query('SELECT name FROM users WHERE email=$1', [
        'other@example.com',
      ])
    ).rows[0].name,
  ).toBe('Other');
});
test('duplicate email rolls back the entire update', async () => {
  expect(
    (
      await patch(
        owner,
        changes({ name: 'Must Not Save', email: 'other@example.com' }),
      )
    ).status,
  ).toBe(409);
  expect((await owner.get('/api/auth/me')).body.data.name).toBe(
    'Updated Owner',
  );
});
test('legacy version-zero cookies remain valid before a password change', async () => {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: String(ownerId),
    issuer: 'sweety',
    audience: 'sweety-web',
    expiresIn: '1h',
  });
  expect(
    (
      await request(app)
        .get('/api/auth/me')
        .set('Cookie', `sweety_session=${token}`)
    ).status,
  ).toBe(200);
});
test('changing a password hashes it, refreshes this session and revokes older sessions', async () => {
  const newPassword = 'ChangedPassword456!';
  const result = await patch(owner, changes({ new_password: newPassword }));
  expect(result.status).toBe(200);
  expect((await owner.get('/api/auth/me')).status).toBe(200);
  expect((await stale.get('/api/auth/me')).status).toBe(401);
  const oldLogin = await request(app)
    .post('/api/auth/login')
    .set('Origin', origin)
    .send({ email: 'changed@example.com', password });
  expect(oldLogin.status).toBe(401);
  const newLogin = await request(app)
    .post('/api/auth/login')
    .set('Origin', origin)
    .send({ email: 'changed@example.com', password: newPassword });
  expect(newLogin.status).toBe(200);
  const { rows } = await pool.query(
    'SELECT password_hash,session_version FROM users WHERE id=$1',
    [ownerId],
  );
  expect(rows[0].password_hash).not.toBe(newPassword);
  expect(await bcrypt.compare(newPassword, rows[0].password_hash)).toBe(true);
  expect(rows[0].session_version).toBe(1);
});
test('shared demo supports profile edits while protecting its public credentials', async () => {
  const demo = request.agent(app);
  await demo
    .post('/api/auth/register')
    .set('Origin', origin)
    .send({ name: 'Demo', email: 'demo@sweety.local', password });
  expect(
    (
      await patch(
        demo,
        changes({ email: 'demo@sweety.local', name: 'Updated Demo' }),
      )
    ).status,
  ).toBe(200);
  expect(
    (await patch(demo, changes({ email: 'stolen@example.com' }))).status,
  ).toBe(403);
  expect(
    (
      await patch(
        demo,
        changes({
          email: 'demo@sweety.local',
          new_password: 'MustNotChange123!',
        }),
      )
    ).status,
  ).toBe(403);
});
