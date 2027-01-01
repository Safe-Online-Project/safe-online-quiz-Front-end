const { Router } = require('express');
const bcrypt = require('bcryptjs');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const { pool } = require('../db');
const { HttpError, asyncRoute, requireAuth } = require('../middleware');
const { isValidEmail, normalizeEmail, requiredText, validatePassword } = require('../validation');

const router = Router();
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' }
});
const registerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many registration attempts. Please try again in 15 minutes.' }
});
const resetRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many reset requests. Please try again later.' }
});

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function cleanUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    schoolId: row.schoolId || row.school_id,
    schoolName: row.schoolName || row.school_name
  };
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve());
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((error) => error ? reject(error) : resolve());
  });
}

function passwordResetUrl(token) {
  const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`;
  const link = new URL('/auth/set-new-password.html', baseUrl);
  link.searchParams.set('token', token);
  return link.href;
}

function resetMailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
  });
}

router.get('/csrf', (req, res, next) => {
  if (!req.session.csrfToken) req.session.csrfToken = randomBytes(32).toString('hex');
  res.json({ csrfToken: req.session.csrfToken });
});

router.get('/setup-invitation/:token', asyncRoute(async (req, res) => {
  const tokenHash = hashToken(req.params.token);
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.role
       FROM account_setup_tokens t
       JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP() AND u.status != 'inactive'
      LIMIT 1`,
    [tokenHash]
  );
  if (!rows.length) throw new HttpError(404, 'This setup link is invalid, expired, or already used.');
  res.json({ user: cleanUser(rows[0]) });
}));

router.get('/password-reset/:token', asyncRoute(async (req, res) => {
  const tokenHash = hashToken(req.params.token);
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.role
       FROM password_reset_tokens t
       JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP() AND u.status = 'active'
      LIMIT 1`,
    [tokenHash]
  );
  if (!rows.length) throw new HttpError(404, 'This password reset link is invalid, expired, or already used.');
  res.json({ user: cleanUser(rows[0]) });
}));

router.get('/me', requireAuth, asyncRoute(async (req, res) => {
  const [memberships] = await pool.execute(
    `SELECT s.id AS schoolId, s.name AS schoolName, m.role
       FROM school_memberships m
       JOIN schools s ON s.id = m.school_id
      WHERE m.user_id = ? AND m.status = 'active'
      ORDER BY m.created_at, s.name`,
    [req.session.account.id]
  );
  res.json({ user: cleanUser(req.authenticatedUser), schools: memberships });
}));

router.post('/switch-school', requireAuth, asyncRoute(async (req, res) => {
  const schoolId = String(req.body.schoolId || '');
  if (!schoolId || schoolId.length > 36) throw new HttpError(400, 'Choose a school.');
  const [rows] = await pool.execute(
    `SELECT m.role, s.id AS schoolId, s.name AS schoolName
       FROM school_memberships m
       JOIN schools s ON s.id = m.school_id
      WHERE m.user_id = ? AND m.school_id = ? AND m.status = 'active'
      LIMIT 1`,
    [req.session.account.id, schoolId]
  );
  if (!rows.length) throw new HttpError(403, 'You do not belong to this school.');
  const [users] = await pool.execute(
    'SELECT id, name, email, status FROM users WHERE id = ? LIMIT 1',
    [req.session.account.id]
  );
  req.session.account.schoolId = rows[0].schoolId;
  await saveSession(req);
  res.json({ user: cleanUser({ ...users[0], ...rows[0] }) });
}));

router.patch('/profile', requireAuth, asyncRoute(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = normalizeEmail(req.body.email);
  const nameError = requiredText(name, 'Name', 120);
  if (nameError) throw new HttpError(400, nameError);
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  const [duplicate] = await pool.execute(
    'SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1',
    [email, req.session.account.id]
  );
  if (duplicate.length) throw new HttpError(409, 'An account with this email already exists.');
  await pool.execute(
    'UPDATE users SET name = ?, email = ? WHERE id = ?',
    [name, email, req.session.account.id]
  );
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, status FROM users WHERE id = ? LIMIT 1',
    [req.session.account.id]
  );
  res.json({ user: cleanUser({ ...rows[0], role: req.authenticatedUser.role, schoolId: req.authenticatedUser.schoolId }) });
}));

router.post('/login', loginRateLimit, asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;
  if (!isValidEmail(email) || typeof password !== 'string' || password.length > 200) {
    throw new HttpError(400, 'Enter a valid email address and password.');
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash, status FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  const user = rows[0];
  if (!user || user.status !== 'active' || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  const [memberships] = await pool.execute(
    `SELECT m.role, s.id AS schoolId, s.name AS schoolName
       FROM school_memberships m
       JOIN schools s ON s.id = m.school_id
      WHERE m.user_id = ? AND m.status = 'active'
      ORDER BY m.created_at, s.name`,
    [user.id]
  );
  if (!memberships.length) throw new HttpError(403, 'Your account is not a member of a school yet. Contact an administrator.');
  const selectedSchool = memberships.find((membership) => membership.schoolId === String(req.body.schoolId || '')) || memberships[0];
  if (req.body.schoolId && !memberships.some((membership) => membership.schoolId === String(req.body.schoolId))) {
    throw new HttpError(403, 'You do not belong to this school.');
  }
  user.role = selectedSchool.role;
  user.schoolId = selectedSchool.schoolId;
  user.schoolName = selectedSchool.schoolName;

  await regenerateSession(req);
  req.session.account = { id: user.id, schoolId: selectedSchool.schoolId };
  req.session.csrfToken = randomBytes(32).toString('hex');
  await saveSession(req);
  res.json({ user: cleanUser(user), schools: memberships, csrfToken: req.session.csrfToken });
}));

router.post('/change-password', requireAuth, asyncRoute(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT password_hash FROM users WHERE id = ? AND status = ? LIMIT 1',
    [req.session.account.id, 'active']
  );
  if (!rows.length || !rows[0].password_hash || !(await bcrypt.compare(String(req.body.currentPassword || ''), rows[0].password_hash))) {
    throw new HttpError(400, 'Your current password is incorrect.');
  }
  const passwordError = validatePassword(req.body.newPassword);
  if (passwordError) throw new HttpError(400, passwordError);
  if (req.body.currentPassword === req.body.newPassword) throw new HttpError(400, 'Choose a password different from your current one.');
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, req.session.account.id]);
  res.json({ ok: true });
}));

router.post('/logout', requireAuth, asyncRoute(async (req, res) => {
  await new Promise((resolve, reject) => {
    req.session.destroy((error) => error ? reject(error) : resolve());
  });
  res.clearCookie('safequiz.sid');
  res.json({ ok: true });
}));

router.post('/setup-password', asyncRoute(async (req, res) => {
  const token = String(req.body.token || '');
  const password = req.body.password;
  const passwordError = validatePassword(password);
  if (!token || token.length > 200) throw new HttpError(400, 'A valid setup token is required.');
  if (passwordError) throw new HttpError(400, passwordError);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [tokens] = await connection.execute(
      `SELECT t.id AS token_id, t.user_id, u.name, u.email, u.role, u.status
         FROM account_setup_tokens t
         JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP()
        FOR UPDATE`,
      [hashToken(token)]
    );
    const invitation = tokens[0];
    if (!invitation || !['student', 'teacher'].includes(invitation.role) || invitation.status === 'inactive') {
      throw new HttpError(400, 'This setup link is invalid, expired, or already used.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await connection.execute(
      'UPDATE users SET password_hash = ?, status = ? WHERE id = ?',
      [passwordHash, 'active', invitation.user_id]
    );
    await connection.execute(
      'UPDATE account_setup_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?',
      [invitation.token_id]
    );
    await connection.execute(
      'UPDATE account_setup_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND id != ? AND used_at IS NULL',
      [invitation.user_id, invitation.token_id]
    );
    await connection.commit();
    res.json({ ok: true, email: invitation.email });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.post('/forgot-password', resetRateLimit, asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  const mailer = resetMailer();
  if (process.env.NODE_ENV === 'production' && !mailer) {
    throw new HttpError(503, 'Password reset email is not configured. Contact your administrator.');
  }

  const [users] = await pool.execute(
    'SELECT id, email FROM users WHERE email = ? AND status = ? LIMIT 1',
    [email, 'active']
  );
  const user = users[0];
  if (user) {
    const token = randomBytes(32).toString('base64url');
    await pool.execute(
      'UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL',
      [user.id]
    );
    await pool.execute(
      `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR))`,
      [randomUUID(), user.id, hashToken(token)]
    );
    const url = passwordResetUrl(token);
    if (mailer) {
      try {
        await mailer.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: user.email,
          subject: 'Reset your SafeQuiz password',
          text: `Use this one-time link within one hour to reset your password: ${url}`
        });
      } catch (error) {
        await pool.execute(
          'UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE token_hash = ?',
          [hashToken(token)]
        );
        throw new HttpError(503, 'The password reset email could not be sent. Please try again later.');
      }
    } else {
      console.info(`Development-only password reset link for ${user.email}: ${url}`);
    }
  }
  res.json({ ok: true });
}));

router.post('/reset-password', asyncRoute(async (req, res) => {
  const token = String(req.body.token || '');
  const passwordError = validatePassword(req.body.password);
  if (!token || token.length > 200) throw new HttpError(400, 'A valid password reset token is required.');
  if (passwordError) throw new HttpError(400, passwordError);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT t.id AS token_id, t.user_id
         FROM password_reset_tokens t
         JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP() AND u.status = 'active'
        FOR UPDATE`,
      [hashToken(token)]
    );
    if (!rows.length) throw new HttpError(400, 'This password reset link is invalid, expired, or already used.');
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    await connection.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, rows[0].user_id]);
    await connection.execute('UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL', [rows[0].user_id]);
    await connection.execute('UPDATE account_setup_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL', [rows[0].user_id]);
    await connection.commit();
    res.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.post('/register', registerRateLimit, asyncRoute(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;
  const invitationCode = String(req.body.invitationCode || '').trim().toUpperCase();
  const nameError = requiredText(name, 'Name', 120);
  const passwordError = validatePassword(password);
  if (nameError) throw new HttpError(400, nameError);
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (passwordError) throw new HttpError(400, passwordError);
  if (!invitationCode || invitationCode.length > 80) throw new HttpError(400, 'Enter a valid class invitation code.');

  const connection = await pool.getConnection();
  let userId;
  let schoolId;
  try {
    await connection.beginTransaction();
    const [codes] = await connection.execute(
      `SELECT codes.id, codes.class_id, codes.max_uses, codes.uses, classes.school_id
         FROM class_invitation_codes codes
         JOIN classes ON classes.id = codes.class_id
        WHERE code_hash = ? AND revoked_at IS NULL
          AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())
          AND (max_uses IS NULL OR uses < max_uses)
        FOR UPDATE`,
      [hashToken(invitationCode)]
    );
    const code = codes[0];
    if (!code) throw new HttpError(400, 'That class invitation code is invalid or expired.');
    schoolId = code.school_id;

    const [existing] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) throw new HttpError(409, 'An account with this email already exists.');

    userId = randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);
    await connection.execute(
      'INSERT INTO users (id, name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, email, passwordHash, 'student', 'active']
    );
    await connection.execute(
      'INSERT INTO class_memberships (class_id, user_id, member_role) VALUES (?, ?, ?)',
      [code.class_id, userId, 'student']
    );
    await connection.execute(
      'INSERT INTO school_memberships (school_id, user_id, role) VALUES (?, ?, ?)',
      [code.school_id, userId, 'student']
    );
    await connection.execute('UPDATE class_invitation_codes SET uses = uses + 1 WHERE id = ?', [code.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await regenerateSession(req);
  req.session.account = { id: userId, schoolId };
  req.session.csrfToken = randomBytes(32).toString('hex');
  await saveSession(req);
  res.status(201).json({
    user: { id: userId, name, email, role: 'student', status: 'active', schoolId },
    csrfToken: req.session.csrfToken
  });
}));


router.post('/register-class-invitation', registerRateLimit, asyncRoute(async (req, res) => {
  const token = String(req.body.token || '');
  const name = String(req.body.name || '').trim();
  const password = req.body.password;
  const nameError = requiredText(name, 'Name', 120);
  const passwordError = validatePassword(password);
  if (token.length < 20 || token.length > 200) throw new HttpError(400, 'A valid class invitation is required.');
  if (nameError) throw new HttpError(400, nameError);
  if (passwordError) throw new HttpError(400, passwordError);

  const connection = await pool.getConnection();
  let userId;
  let schoolId;
  let email;
  try {
    await connection.beginTransaction();
    const [invites] = await connection.execute(
      `SELECT i.id AS invitation_id, i.class_id, i.invited_email, c.school_id
         FROM class_email_invitations i
         JOIN classes c ON c.id = i.class_id
        WHERE i.token_hash = ? AND i.used_at IS NULL AND i.revoked_at IS NULL
          AND i.expires_at > UTC_TIMESTAMP() AND c.status = 'active'
        FOR UPDATE`,
      [hashToken(token)]
    );
    const invitation = invites[0];
    if (!invitation) throw new HttpError(400, 'This class invitation is invalid, expired, or already used.');
    email = normalizeEmail(invitation.invited_email);
    schoolId = invitation.school_id;

    const [existingRows] = await connection.execute(
      'SELECT id, role, status, password_hash FROM users WHERE email = ? LIMIT 1 FOR UPDATE',
      [email]
    );
    const existing = existingRows[0];
    const passwordHash = await bcrypt.hash(password, 12);
    if (existing) {
      if (existing.role !== 'student' || existing.status === 'inactive') {
        throw new HttpError(409, 'This email already belongs to an account that cannot join as a student. Contact the school administrator.');
      }
      if (existing.status === 'active' && existing.password_hash) {
        throw new HttpError(409, 'An account with this email already exists. Please sign in first, then open the invitation link again.');
      }
      userId = existing.id;
      await connection.execute(
        'UPDATE users SET name = ?, password_hash = ?, status = ? WHERE id = ?',
        [name, passwordHash, 'active', userId]
      );
    } else {
      userId = randomUUID();
      await connection.execute(
        'INSERT INTO users (id, name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, name, email, passwordHash, 'student', 'active']
      );
    }
    const [targetMemberships] = await connection.execute(
      'SELECT role FROM school_memberships WHERE school_id = ? AND user_id = ? LIMIT 1',
      [schoolId, userId]
    );
    if (targetMemberships.length && targetMemberships[0].role !== 'student') {
      throw new HttpError(403, 'This account does not have the student role in the invited school.');
    }
    await connection.execute(
      `INSERT INTO school_memberships (school_id, user_id, role, status)
       VALUES (?, ?, 'student', 'active')
       ON DUPLICATE KEY UPDATE role = 'student', status = 'active'`,
      [schoolId, userId]
    );
    await connection.execute(
      `INSERT INTO class_memberships (class_id, user_id, member_role)
       VALUES (?, ?, 'student')
       ON DUPLICATE KEY UPDATE member_role = 'student'`,
      [invitation.class_id, userId]
    );
    await connection.execute('UPDATE class_email_invitations SET used_at = UTC_TIMESTAMP() WHERE id = ?', [invitation.invitation_id]);
    await connection.execute('UPDATE account_setup_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL', [userId]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await regenerateSession(req);
  req.session.account = { id: userId, schoolId };
  req.session.csrfToken = randomBytes(32).toString('hex');
  await saveSession(req);
  res.status(201).json({
    user: { id: userId, name, email, role: 'student', status: 'active', schoolId },
    csrfToken: req.session.csrfToken
  });
}));

module.exports = router;
