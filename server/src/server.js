const app = require('./app');
const config = require('./config/env');
const pool = require('./config/db');
const server = app.listen(config.port, '127.0.0.1', () =>
  console.log(`Sweety API listening at http://127.0.0.1:${config.port}`),
);
function shutdown() {
  server.close(() => pool.end().then(() => process.exit(0)));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
