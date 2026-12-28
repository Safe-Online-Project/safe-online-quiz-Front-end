require('dotenv').config();
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const MySQLStoreFactory = require('express-mysql-session');
const helmet = require('helmet');
const { pool, sessionPool } = require('./db');
const { csrfProtection } = require('./middleware');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const classRoutes = require('./routes/classes');
const quizRoutes = require('./routes/quizzes');
const announcementRoutes = require('./routes/announcements');
const examRoutes = require('./routes/exams');

const port = Number(process.env.PORT || 3000);
const sessionSecret = process.env.SESSION_SECRET || '';
if (sessionSecret.length < 32 || /replace-this|change-me|your-secret|example/i.test(sessionSecret)) {
  throw new Error('Set SESSION_SECRET to a unique random value of at least 32 characters in backend/.env. Do not use the sample value.');
}

const app = express();
const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 8 * 60 * 60 * 1000,
  createDatabaseTable: true,
  schema: {
    tableName: 'web_sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires_at',
      data: 'session_data'
    }
  }
}, sessionPool);

app.disable('x-powered-by');
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      mediaSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'The request body must be a JSON object.' });
  }
  next();
});
app.use(session({
  name: 'safequiz.sid',
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000
  }
}));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
});
app.use('/api', csrfProtection);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(express.static(path.resolve(__dirname, '..', 'frontend'), {
  extensions: ['html'],
  index: 'index.html',
  maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0
}));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status : error.code === 'ER_DUP_ENTRY' ? 409 : 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: status >= 500
      ? 'The server could not complete this request.'
      : status === 409 && error.code === 'ER_DUP_ENTRY' ? 'The requested change conflicts with existing data.' : error.message
  });
});

async function start() {
  await pool.query('SELECT 1');
  app.listen(port, () => {
    console.log(`SafeQuiz server listening at http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch(async (error) => {
    console.error(`SafeQuiz could not start: ${error.message}`);
    console.error('Check that MySQL is running, backend/.env is configured, and you ran npm run db:migrate.');
    await pool.end();
    sessionPool.end();
    process.exitCode = 1;
  });
}

module.exports = app;
