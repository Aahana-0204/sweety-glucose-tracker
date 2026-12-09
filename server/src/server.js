const app = require('./app');
const config = require('./config/env');
const pool = require('./config/db');
const server = app.listen(config.port, config.host, () =>
  console.log(`Sweety API listening on ${config.host}:${config.port}`),
);
function shutdown() {
  server.close(() => pool.end().then(() => process.exit(0)));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
