process.env.NODE_ENV = 'production';
process.env.TRUST_PROXY = '1';
jest.mock('../src/services/authService', () => ({
  login: jest.fn(async () => ({
    id: 1,
    name: 'Synthetic User',
    email: 'synthetic@example.com',
  })),
}));
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');
afterAll(() => pool.end());

describe('production browser security', () => {
  test('binds to the production network interface and trusts only one configured proxy hop', () => {
    expect(require('../src/config/env').host).toBe('0.0.0.0');
    expect(app.get('trust proxy')).toBe(1);
    expect(app.get('trust proxy fn')('127.0.0.1', 0)).toBe(true);
    expect(app.get('trust proxy fn')('127.0.0.1', 1)).toBe(false);
  });
  test('sets Secure, HttpOnly and SameSite session cookie flags', async () => {
    const result = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .send({ email: 'synthetic@example.com', password: 'TestPass123!' });
    expect(result.status).toBe(200);
    const cookie = result.headers['set-cookie'][0];
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(result.body.data).not.toHaveProperty('token');
  });
  test('clears the cookie using the same production security attributes', async () => {
    const result = await request(app)
      .post('/api/auth/logout')
      .set('Origin', 'http://localhost:5173');
    expect(result.status).toBe(200);
    expect(result.headers['set-cookie'][0]).toMatch(/sweety_session=;/);
    expect(result.headers['set-cookie'][0]).toContain('Secure');
    expect(result.headers['set-cookie'][0]).toContain('HttpOnly');
  });
  test('returns security headers and JSON API errors without stack traces', async () => {
    const result = await request(app).get('/api/not-a-route');
    expect(result.status).toBe(404);
    expect(result.headers['x-content-type-options']).toBe('nosniff');
    expect(result.headers['content-security-policy']).toContain(
      "default-src 'self'",
    );
    expect(result.body).toEqual({
      success: false,
      message: 'Endpoint not found.',
    });
    expect(result.headers['x-powered-by']).toBeUndefined();
  });
});
