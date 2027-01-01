const { timingSafeEqual } = require('node:crypto');
const { pool } = require('./db');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

async function authenticatedUser(req, res) {
  if (!req.session.account) throw new HttpError(401, 'Please sign in to continue.');
  if (req.authenticatedUser) return req.authenticatedUser;
  const requestedSchoolId = String(req.get('X-SafeQuiz-School') || '').trim();
  const sessionSchoolId = req.session.account.schoolId || null;
  const schoolId = requestedSchoolId || sessionSchoolId;
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.status, m.role, m.school_id, s.name AS school_name
       FROM users u
       JOIN school_memberships m ON m.user_id = u.id AND m.status = 'active'
       JOIN schools s ON s.id = m.school_id
      WHERE u.id = ? AND (? IS NULL OR m.school_id = ?)
      ORDER BY m.created_at, m.school_id
      LIMIT 1`,
    [req.session.account.id, schoolId, schoolId]
  );
  let user = rows[0];
  if (!user && requestedSchoolId) {
    throw new HttpError(403, 'You do not belong to the selected school.');
  }
  if (!user || user.status !== 'active') {
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => error ? reject(error) : resolve());
    });
    res.clearCookie('safequiz.sid');
    throw new HttpError(401, 'Your account is unavailable. Please sign in again.');
  }
  user.schoolId = user.school_id;
  user.schoolName = user.school_name;
  req.authenticatedUser = user;
  return user;
}

function requireAuth(req, res, next) {
  authenticatedUser(req, res).then(() => next()).catch(next);
}

function requireRole(...roles) {
  return (req, res, next) => authenticatedUser(req, res)
    .then((user) => {
      if (!roles.includes(user.role)) throw new HttpError(403, 'You do not have permission to perform this action.');
      next();
    })
    .catch(next);
}

function csrfProtection(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const expected = req.session.csrfToken;
  const provided = req.get('X-CSRF-Token');
  if (!expected || !provided) return next(new HttpError(403, 'Refresh the page and try again.'));
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length || !timingSafeEqual(expectedBuffer, providedBuffer)) {
    return next(new HttpError(403, 'Your session expired. Refresh the page and try again.'));
  }
  const origin = req.get('Origin');
  if (origin && origin !== `${req.protocol}://${req.get('host')}`) {
    return next(new HttpError(403, 'Cross-site request rejected.'));
  }
  next();
}

module.exports = { HttpError, asyncRoute, csrfProtection, requireAuth, requireRole };
