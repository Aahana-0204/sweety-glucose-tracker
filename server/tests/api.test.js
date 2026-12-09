process.env.NODE_ENV = 'test';
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const pool = require('../src/config/db');
const config = require('../src/config/env');
const app = require('../src/app');
const { today } = require('../src/utils/dates');
const origin = 'http://localhost:5173';
let alice, bob, aliceId;
const reading = (overrides = {}) => ({
  reading_date: '2024-03-15',
  time_slot: 'morning_fasting',
  glucose_value: 110,
  ...overrides,
});
const post = (agent, url, body) =>
  agent.post(url).set('Origin', origin).send(body);
const put = (agent, url, body) =>
  agent.put(url).set('Origin', origin).send(body);
beforeAll(async () => {
  if (new URL(config.databaseUrl).pathname !== '/sweety_test_db')
    throw new Error('Tests only run against sweety_test_db.');
  await pool.query(
    fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'),
  );
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
  alice = request.agent(app);
  bob = request.agent(app);
  const first = await post(alice, '/api/auth/register', {
    name: 'Alice Example',
    email: ' ALICE@example.com ',
    password: 'TestPass123!',
  });
  expect(first.status).toBe(201);
  aliceId = first.body.data.id;
  expect(first.body.data.email).toBe('alice@example.com');
  expect(first.body.data).not.toHaveProperty('password_hash');
  expect(first.headers['set-cookie'][0]).toMatch(/HttpOnly/);
  expect(first.headers['set-cookie'][0]).toMatch(/SameSite=Lax/);
  await post(bob, '/api/auth/register', {
    name: 'Bob Example',
    email: 'bob@example.com',
    password: 'TestPass123!',
  });
}, 30000);
beforeEach(async () => {
  await pool.query('TRUNCATE readings RESTART IDENTITY');
});
afterAll(async () => {
  await pool.end();
});

describe('authentication and request security', () => {
  test('health checks the actual database', async () =>
    expect((await request(app).get('/api/health')).body.data.status).toBe(
      'ok',
    ));
  test('restores session without disclosing the hash', async () => {
    const res = await alice.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Alice Example');
    expect(res.body.data.password_hash).toBeUndefined();
    const { rows } = await pool.query(
      'SELECT password_hash FROM users WHERE id=$1',
      [aliceId],
    );
    expect(rows[0].password_hash).toMatch(/^\$2[ab]\$12\$/);
  });
  test('rejects duplicate normalized email', async () =>
    expect(
      (
        await post(request(app), '/api/auth/register', {
          name: 'Another',
          email: 'ALICE@EXAMPLE.COM',
          password: 'TestPass123!',
        })
      ).status,
    ).toBe(409));
  test.each([
    { name: '', email: 'valid@example.com', password: 'TestPass123!' },
    { name: 'Valid', email: 'invalid', password: 'TestPass123!' },
    { name: 'Valid', email: 'valid@example.com', password: 'short' },
    { name: 'Valid', email: 'valid@example.com', password: 'é'.repeat(37) },
  ])('rejects invalid registration %#', async (body) =>
    expect((await post(request(app), '/api/auth/register', body)).status).toBe(
      400,
    ),
  );
  test('logs in with normalized email and logs out', async () => {
    const agent = request.agent(app);
    expect(
      (
        await post(agent, '/api/auth/login', {
          email: ' ALICE@EXAMPLE.COM ',
          password: 'TestPass123!',
        })
      ).status,
    ).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(200);
    expect((await post(agent, '/api/auth/logout', {})).status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });
  test('rejects incorrect password and unknown user uniformly', async () => {
    for (const email of ['alice@example.com', 'nobody@example.com']) {
      const res = await post(request(app), '/api/auth/login', {
        email,
        password: 'WrongPass123!',
      });
      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password.');
    }
  });
  test.each(['/api/readings', '/api/reports/daily', '/api/auth/me'])(
    'protects %s',
    async (url) => expect((await request(app).get(url)).status).toBe(401),
  );
  test('rejects tampered JWT', async () =>
    expect(
      (
        await request(app)
          .get('/api/readings')
          .set('Cookie', 'sweety_session=forged')
      ).status,
    ).toBe(401));
  test('rejects untrusted or missing origins', async () => {
    for (const untrusted of ['', 'https://evil.example'])
      expect(
        (
          await alice
            .post('/api/readings')
            .set('Origin', untrusted)
            .send(reading())
        ).status,
      ).toBe(403);
  });
  test('rejects malformed JSON and oversized body', async () => {
    const bad = await alice
      .post('/api/readings')
      .set('Origin', origin)
      .set('Content-Type', 'application/json')
      .send('{invalid');
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);
    expect(
      (await post(alice, '/api/readings', { value: 'x'.repeat(11000) })).status,
    ).toBe(413);
  });
  test('rate limits repeated authentication attempts', async () => {
    let result;
    for (let i = 0; i < 31; i += 1)
      result = await post(request(app), '/api/auth/login', {});
    expect(result.status).toBe(429);
    expect(result.body.message).toContain('Too many attempts');
  });
});

describe('readings and ownership', () => {
  test('combines slot and exact-value filters across history without exposing another user', async () => {
    await post(
      alice,
      '/api/readings',
      reading({ reading_date: '2024-03-15', glucose_value: 100 }),
    );
    await post(
      alice,
      '/api/readings',
      reading({
        reading_date: '2024-03-16',
        time_slot: 'after_lunch',
        glucose_value: 120,
      }),
    );
    await post(
      alice,
      '/api/readings',
      reading({
        reading_date: '2024-03-17',
        time_slot: 'after_lunch',
        glucose_value: 100,
      }),
    );
    await post(
      bob,
      '/api/readings',
      reading({
        reading_date: '2024-03-18',
        time_slot: 'after_lunch',
        glucose_value: 120,
      }),
    );
    const matched = (
      await alice.get('/api/readings?slot=after_lunch&value=120&limit=1')
    ).body.data;
    expect(matched.pagination.total).toBe(1);
    expect(matched.readings[0].reading_date).toBe('2024-03-16');
    const paged = (
      await alice.get('/api/readings?slot=after_lunch&limit=1&page=2')
    ).body.data;
    expect(paged.pagination.total).toBe(2);
    expect(paged.pagination.totalPages).toBe(2);
    expect(paged.readings[0].reading_date).toBe('2024-03-16');
  });
  test.each([
    'slot=bedtime',
    'slot=__proto__',
    'value=39',
    'value=601',
    'value=100.5',
    'value=abc',
  ])('rejects invalid history filter %s', async (query) => {
    expect((await alice.get(`/api/readings?${query}`)).status).toBe(400);
  });
  test('creates, gets, updates and deletes a reading', async () => {
    const created = await post(alice, '/api/readings', reading());
    expect(created.status).toBe(201);
    const id = created.body.data.id;
    expect(
      (await alice.get(`/api/readings/${id}`)).body.data.glucose_value,
    ).toBe(110);
    const updated = await put(
      alice,
      `/api/readings/${id}`,
      reading({ glucose_value: 125, time_slot: 'after_lunch' }),
    );
    expect(updated.status).toBe(200);
    expect(updated.body.data.glucose_value).toBe(125);
    expect(
      (await alice.delete(`/api/readings/${id}`).set('Origin', origin)).status,
    ).toBe(200);
    expect((await alice.get(`/api/readings/${id}`)).status).toBe(404);
  });
  test.each([undefined, '', null])('requires a value: %s', async (value) => {
    const res = await post(
      alice,
      '/api/readings',
      reading({ glucose_value: value }),
    );
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Please enter a glucose value.');
  });
  test.each([39, 601, -1, 110.5, 'abc', '100mg', true, [], {}, '1e2', ' 110 '])(
    'rejects invalid glucose %j',
    async (value) => {
      const res = await post(
        alice,
        '/api/readings',
        reading({ glucose_value: value }),
      );
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
    },
  );
  test.each([40, 600])('accepts boundary %i', async (value) =>
    expect(
      (await post(alice, '/api/readings', reading({ glucose_value: value })))
        .status,
    ).toBe(201),
  );
  test.each([
    '2024-02-30',
    '2023-02-29',
    'not-a-date',
    '',
    '2024-2-01',
    '1800-01-01',
  ])('rejects invalid date %s', async (date) =>
    expect(
      (await post(alice, '/api/readings', reading({ reading_date: date })))
        .status,
    ).toBe(400),
  );
  test('rejects future dates', async () => {
    const res = await post(
      alice,
      '/api/readings',
      reading({ reading_date: '2999-01-01' }),
    );
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Date cannot be in the future.');
  });
  test.each(['bedtime', '__proto__', null])(
    'rejects invalid slot %s',
    async (slot) =>
      expect(
        (await post(alice, '/api/readings', reading({ time_slot: slot })))
          .status,
      ).toBe(400),
  );
  test('rejects missing request fields', async () =>
    expect((await post(alice, '/api/readings', {})).status).toBe(400));
  test('rejects duplicate slots and four-reading overflow', async () => {
    await post(alice, '/api/readings', reading({ time_slot: 'after_lunch' }));
    const duplicate = await post(
      alice,
      '/api/readings',
      reading({ time_slot: 'after_lunch' }),
    );
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toBe(
      'You already have an After lunch reading for this date.',
    );
    for (const slot of ['morning_fasting', 'after_breakfast', 'after_dinner'])
      expect(
        (await post(alice, '/api/readings', reading({ time_slot: slot })))
          .status,
      ).toBe(201);
    const fifth = await post(alice, '/api/readings', reading());
    expect(fifth.status).toBe(409);
    expect(fifth.body.message).toBe('You can add only 4 readings per day.');
    const first = (await alice.get('/api/readings')).body.data.readings[0];
    expect(
      (
        await put(alice, `/api/readings/${first.id}`, {
          ...first,
          glucose_value: 115,
        })
      ).status,
    ).toBe(200);
  });
  test('serializes concurrent duplicate creation', async () => {
    const results = await Promise.all([
      post(alice, '/api/readings', reading()),
      post(alice, '/api/readings', reading()),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });
  test('does not allow editing into an occupied slot', async () => {
    const first = await post(alice, '/api/readings', reading());
    await post(alice, '/api/readings', reading({ time_slot: 'after_lunch' }));
    expect(
      (
        await put(
          alice,
          `/api/readings/${first.body.data.id}`,
          reading({ time_slot: 'after_lunch' }),
        )
      ).status,
    ).toBe(409);
  });
  test('isolates other users on list, get, edit, delete and report', async () => {
    const created = await post(alice, '/api/readings', reading());
    const id = created.body.data.id;
    expect((await bob.get('/api/readings')).body.data.readings).toEqual([]);
    expect((await bob.get(`/api/readings/${id}`)).status).toBe(404);
    expect((await put(bob, `/api/readings/${id}`, reading())).status).toBe(404);
    expect(
      (await bob.delete(`/api/readings/${id}`).set('Origin', origin)).status,
    ).toBe(404);
    expect(
      (await bob.get('/api/reports/daily?date=2024-03-15')).body.data.count,
    ).toBe(0);
    expect((await alice.get(`/api/readings/${id}`)).status).toBe(200);
  });
  test.each(['abc', '-1', '0', '1.2', '99999999999999999'])(
    'validates reading ID %s',
    async (id) =>
      expect((await alice.get(`/api/readings/${id}`)).status).toBe(400),
  );
  test('orders dates descending and slots chronologically, filters and paginates', async () => {
    for (const slot of [
      'after_dinner',
      'after_lunch',
      'after_breakfast',
      'morning_fasting',
    ])
      await post(alice, '/api/readings', reading({ time_slot: slot }));
    await post(alice, '/api/readings', reading({ reading_date: '2024-03-16' }));
    const first = (await alice.get('/api/readings?limit=2')).body.data;
    expect(first.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 5,
      totalPages: 3,
    });
    expect(first.readings[0].reading_date).toBe('2024-03-16');
    expect(first.readings[1].time_slot).toBe('morning_fasting');
    const filtered = (await alice.get('/api/readings?date=2024-03-15')).body
      .data;
    expect(filtered.readings).toHaveLength(4);
    expect(filtered.readings.at(-1).time_slot).toBe('after_dinner');
    expect(
      (await alice.get('/api/readings?page=3&limit=2')).body.data.readings,
    ).toHaveLength(1);
  });
  test.each(['page=0', 'limit=101', 'page=abc', 'limit=1.5', 'date=invalid'])(
    'validates filters %s',
    async (query) =>
      expect((await alice.get(`/api/readings?${query}`)).status).toBe(400),
  );
  test('database enforces unique, range, slot and future-date constraints', async () => {
    const sql =
      'INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4)';
    await pool.query(sql, [aliceId, '2024-03-15', 'morning_fasting', 100]);
    await expect(
      pool.query(sql, [aliceId, '2024-03-15', 'morning_fasting', 101]),
    ).rejects.toMatchObject({ code: '23505' });
    for (const values of [
      [aliceId, '2024-03-15', 'after_lunch', 39],
      [aliceId, '2024-03-15', 'invalid', 100],
      [aliceId, '2999-01-01', 'after_lunch', 100],
    ])
      await expect(pool.query(sql, values)).rejects.toMatchObject({
        code: '23514',
      });
  });
});

describe('actual SQL report aggregates', () => {
  async function add(date, value, slot = 'morning_fasting') {
    await post(
      alice,
      '/api/readings',
      reading({ reading_date: date, glucose_value: value, time_slot: slot }),
    );
  }
  test('daily max min rounded average and ordered slot details', async () => {
    await add('2024-03-15', 100);
    await add('2024-03-15', 120, 'after_lunch');
    await add('2024-03-15', 111, 'after_dinner');
    await add('2024-03-14', 500);
    const data = (await alice.get('/api/reports/daily?date=2024-03-15')).body
      .data;
    expect(data).toMatchObject({
      highest: 120,
      lowest: 100,
      average: 110.3,
      count: 3,
      period: { start: '2024-03-15', end: '2024-03-15' },
    });
    expect(data.readings.map((r) => r.time_slot)).toEqual([
      'morning_fasting',
      'after_lunch',
      'after_dinner',
    ]);
  });
  test('empty reports return null statistics rather than fake glucose zeroes', async () => {
    const data = (await alice.get('/api/reports/daily?date=2024-03-15')).body
      .data;
    expect(data).toMatchObject({
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      readings: [],
    });
  });
  test('month-to-date includes first day through selected date only', async () => {
    for (const date of ['2024-02-29', '2024-03-01', '2024-03-15', '2024-03-16'])
      await add(date, 100);
    const data = (await alice.get('/api/reports/month-to-date?date=2024-03-15'))
      .body.data;
    expect(data.count).toBe(2);
    expect(data.period).toEqual({ start: '2024-03-01', end: '2024-03-15' });
  });
  test('monthly means previous calendar month including leap day', async () => {
    for (const date of ['2024-01-31', '2024-02-01', '2024-02-29', '2024-03-01'])
      await add(date, 100);
    const data = (await alice.get('/api/reports/monthly?date=2024-03-15')).body
      .data;
    expect(data.count).toBe(2);
    expect(data.period).toEqual({ start: '2024-02-01', end: '2024-02-29' });
  });
  test.each([
    ['2025-01-20', '2024-12-01', '2024-12-31'],
    ['2023-03-31', '2023-02-01', '2023-02-28'],
    ['2024-05-31', '2024-04-01', '2024-04-30'],
  ])('handles monthly boundaries from %s', async (date, start, end) =>
    expect(
      (await alice.get(`/api/reports/monthly?date=${date}`)).body.data.period,
    ).toEqual({ start, end }),
  );
  test('defaults report reference to Kolkata today', async () =>
    expect((await alice.get('/api/reports/daily')).body.data.date).toBe(
      today(),
    ));
  test('rejects future and malformed reference dates and unknown report types', async () => {
    expect((await alice.get('/api/reports/daily?date=2999-01-01')).status).toBe(
      400,
    );
    expect((await alice.get('/api/reports/daily?date=invalid')).status).toBe(
      400,
    );
    expect((await alice.get('/api/reports/weekly')).status).toBe(404);
  });
});
