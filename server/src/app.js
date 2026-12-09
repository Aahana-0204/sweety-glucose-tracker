const express = require('express');
const path = require('node:path');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config/env');
const pool = require('./config/db');
const AppError = require('./utils/AppError');
const app = express();
app.disable('x-powered-by');
if (config.trustProxy) app.set('trust proxy', config.trustProxy);
app.use(helmet());
app.use(cors({ origin: config.origins, credentials: true }));
app.use((req, res, next) => {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    !config.origins.includes(req.get('origin'))
  )
    return next(new AppError(403, 'Request origin is not trusted.'));
  next();
});
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ success: true, data: { status: 'ok' } });
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/readings', require('./routes/readingRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api', (req, res, next) =>
  next(new AppError(404, 'Endpoint not found.')),
);
if (config.production) {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('/{*path}', (req, res) =>
    res.sendFile(path.join(clientDist, 'index.html')),
  );
}
app.use((req, res, next) => next(new AppError(404, 'Endpoint not found.')));
app.use(require('./middleware/errorMiddleware'));
module.exports = app;
