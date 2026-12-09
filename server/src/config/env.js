const path = require('node:path');
require('dotenv').config({
  path: path.resolve(__dirname, '../../../.env'),
  quiet: true,
});

const config = {
  port: Number(process.env.PORT || 4000),
  host:
    process.env.HOST ||
    (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  databaseUrl:
    process.env.NODE_ENV === 'test'
      ? process.env.TEST_DATABASE_URL
      : process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  production: process.env.NODE_ENV === 'production',
  origins: (
    process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535)
  throw new Error('PORT must be an integer from 1 to 65535.');
if (
  !Number.isInteger(config.trustProxy) ||
  config.trustProxy < 0 ||
  config.trustProxy > 5
)
  throw new Error('TRUST_PROXY must be a hop count from 0 to 5.');
if (!config.databaseUrl)
  throw new Error('Configure DATABASE_URL (and TEST_DATABASE_URL for tests).');
if (!config.jwtSecret || config.jwtSecret.length < 32)
  throw new Error('JWT_SECRET must have at least 32 characters.');
module.exports = config;
