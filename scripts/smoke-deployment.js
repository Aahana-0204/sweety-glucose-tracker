const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const { today } = require('../server/src/utils/dates');

async function smokeDeployment(address) {
  const target = new URL(address);
  if (
    !['http:', 'https:'].includes(target.protocol) ||
    target.username ||
    target.password
  )
    throw new Error(
      'Provide a public HTTP(S) application URL without credentials.',
    );
  const origin = target.origin;
  let cookie = '';
  let readingId;
  async function call(path, method = 'GET', body) {
    const response = await fetch(`${origin}/api${path}`, {
      method,
      headers: {
        Origin: origin,
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    assert.equal(
      response.ok,
      true,
      `${method} ${path}: ${result.message || response.status}`,
    );
    return { response, data: result.data };
  }
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`${origin}/api/health`, {
        signal: AbortSignal.timeout(2000),
      });
      if (response.ok) break;
    } catch {
      /* A newly started container may still be applying its schema. */
    }
    if (attempt === 29)
      throw new Error('Application health check did not become ready.');
    await delay(1000);
  }
  assert.equal((await call('/health')).data.status, 'ok');
  const page = await fetch(`${origin}/login`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Sweety/);
  const suffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const credentials = {
    name: 'Deployment Check',
    email: `smoke-${suffix}@example.com`,
    password: crypto.randomBytes(20).toString('hex'),
  };
  const registered = await call('/auth/register', 'POST', credentials);
  cookie = registered.response.headers.getSetCookie()[0].split(';')[0];
  assert.ok(cookie.startsWith('sweety_session='));
  if (target.protocol === 'https:')
    assert.match(registered.response.headers.getSetCookie()[0], /; Secure/);
  try {
    assert.equal((await call('/auth/me')).data.email, credentials.email);
    const reading = {
      reading_date: today(),
      time_slot: 'morning_fasting',
      glucose_value: 120,
    };
    readingId = (await call('/readings', 'POST', reading)).data.id;
    const report = (await call(`/reports/daily?date=${reading.reading_date}`))
      .data;
    assert.equal(report.count, 1);
    assert.equal(report.average, 120);
    assert.equal(
      (
        await call(`/readings/${readingId}`, 'PUT', {
          ...reading,
          glucose_value: 125,
        })
      ).data.glucose_value,
      125,
    );
    await call(`/readings/${readingId}`, 'DELETE');
    readingId = undefined;
    assert.equal(
      (await call(`/reports/daily?date=${reading.reading_date}`)).data.count,
      0,
    );
    await call('/auth/logout', 'POST', {});
    cookie = '';
    console.log(
      `Deployment smoke check passed: ${origin} (frontend, database, auth, CRUD, reports, logout).`,
    );
  } finally {
    // Only this run's synthetic reading may be removed; existing account data is untouched.
    if (readingId)
      await call(`/readings/${readingId}`, 'DELETE').catch(() => {});
  }
}

smokeDeployment(process.argv[2]).catch((error) => {
  console.error(`Deployment smoke check failed: ${error.message}`);
  process.exitCode = 1;
});
