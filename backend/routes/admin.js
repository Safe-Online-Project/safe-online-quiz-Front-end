const { Router } = require('express');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const { pool } = require('../db');
const { HttpError, asyncRoute, requireRole } = require('../middleware');
const { isValidEmail, normalizeEmail, requiredText } = require('../validation');

const router = Router();

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function setupUrl(token) {
  const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`;
  const link = new URL('/auth/set-new-password.html', baseUrl);
  link.searchParams.set('setup', token);
  return link.href;
}

async function createSetupLink(connection, userId, adminId) {
  const token = randomBytes(32).toString('base64url');
  await connection.execute(
    'UPDATE account_setup_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL',
    [userId]
  );
  await connection.execute(
    `INSERT INTO account_setup_tokens (id, user_id, token_hash, created_by, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY))`,
    [randomUUID(), userId, hashToken(token), adminId]
  );
  return setupUrl(token);
}

router.use(requireRole('admin'));

router.get('/users', asyncRoute(async (req, res) => {
  const [users] = await pool.execute(
    `SELECT u.id, u.name, u.email, sm.role,
            CASE WHEN u.status != 'active' THEN u.status ELSE sm.status END AS status,
            u.created_at,
            COALESCE(GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', '), '—') AS className
       FROM users u
       JOIN school_memberships sm ON sm.user_id = u.id AND sm.school_id = ?
       LEFT JOIN class_memberships m ON m.user_id = u.id
       LEFT JOIN classes c ON c.id = m.class_id AND c.school_id = sm.school_id
      GROUP BY u.id, sm.role, sm.status, u.status, u.created_at
      ORDER BY u.created_at DESC
      LIMIT 500`,
    [req.authenticatedUser.schoolId]
  );
  res.json({ users });
}));

router.post('/schools', asyncRoute(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const nameError = requiredText(name, 'School name', 160);
  if (nameError) throw new HttpError(400, nameError);
  const schoolId = randomUUID();
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150) || 'school';
  const slug = `${baseSlug}-${schoolId.slice(0, 8)}`;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('INSERT INTO schools (id, name, slug) VALUES (?, ?, ?)', [schoolId, name, slug]);
    await connection.execute(
      'INSERT INTO school_memberships (school_id, user_id, role) VALUES (?, ?, ?)',
      [schoolId, req.authenticatedUser.id, 'admin']
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  req.session.account.schoolId = schoolId;
  await new Promise((resolve, reject) => req.session.save((error) => error ? reject(error) : resolve()));
  res.status(201).json({ school: { id: schoolId, name, role: 'admin' } });
}));

router.post('/memberships', asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const role = String(req.body.role || '').toLowerCase();
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (!['student', 'teacher', 'admin'].includes(role)) throw new HttpError(400, 'Choose a valid school role.');
  const [users] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (!users.length) throw new HttpError(404, 'Create this account first, then add it to the school.');
  if (users[0].id === req.session.account.id) throw new HttpError(400, 'You cannot change your own school role here.');
  await pool.execute(
    `INSERT INTO school_memberships (school_id, user_id, role) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE role = VALUES(role), status = 'active'`,
    [req.authenticatedUser.schoolId, users[0].id, role]
  );
  res.status(201).json({ userId: users[0].id, email, role });
}));

async function createInvitedAccount(req, res, requestedRole) {
  const name = String(req.body.name || '').trim();
  const email = normalizeEmail(req.body.email);
  const nameError = requiredText(name, 'Name', 120);
  if (nameError) throw new HttpError(400, nameError);
  if (!['student', 'teacher'].includes(requestedRole)) throw new HttpError(400, 'Choose a student or teacher role.');
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  let classId = String(req.body.classId || '');
  const requestedClassName = String(req.body.className || '').trim();
  if (requestedRole === 'student' && !classId && !requestedClassName) throw new HttpError(400, 'Choose a class for the student account.');
  let className = '—';

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) throw new HttpError(409, 'An account with this email already exists.');
    if (!classId && requestedClassName) {
      const [classesByName] = await connection.execute(
        'SELECT id, name FROM classes WHERE LOWER(name) = LOWER(?) AND school_id = ? AND status = ? LIMIT 1',
        [requestedClassName, req.authenticatedUser.schoolId, 'active']
      );
      if (classesByName.length) classId = classesByName[0].id;
    }
    if (requestedRole === 'student' && !classId) throw new HttpError(400, 'Choose an active class for the student account.');
    if (classId) {
      const [classes] = await connection.execute(
        'SELECT id, name FROM classes WHERE id = ? AND school_id = ? AND status = ? LIMIT 1',
        [classId, req.authenticatedUser.schoolId, 'active']
      );
      if (!classes.length) throw new HttpError(400, 'Choose an active class.');
      className = classes[0].name;
    }

    const teacherId = randomUUID();
    await connection.execute(
      'INSERT INTO users (id, name, email, role, status) VALUES (?, ?, ?, ?, ?)',
      [teacherId, name, email, requestedRole, 'pending_setup']
    );
    await connection.execute(
      'INSERT INTO school_memberships (school_id, user_id, role) VALUES (?, ?, ?)',
      [req.authenticatedUser.schoolId, teacherId, requestedRole]
    );
    if (classId) {
      await connection.execute(
        'INSERT INTO class_memberships (class_id, user_id, member_role) VALUES (?, ?, ?)',
        [classId, teacherId, requestedRole]
      );
    }
    const invitationUrl = await createSetupLink(connection, teacherId, req.session.account.id);
    await connection.execute(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [req.session.account.id, `${requestedRole}_invited`, JSON.stringify({ accountId: teacherId, email })]
    );
    await connection.commit();
    res.status(201).json({
      user: { id: teacherId, name, email, role: requestedRole, status: 'pending_setup', className },
      setupUrl: invitationUrl,
      expiresInDays: 7
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

router.post('/users', asyncRoute(async (req, res) => {
  await createInvitedAccount(req, res, String(req.body.role || '').toLowerCase());
}));

router.post('/teachers', asyncRoute(async (req, res) => {
  await createInvitedAccount(req, res, 'teacher');
}));

router.post('/users/:id/setup-link', asyncRoute(async (req, res) => {
  const [users] = await pool.execute(
    `SELECT u.id, u.name, u.email, sm.role, u.status
       FROM users u JOIN school_memberships sm ON sm.user_id = u.id
      WHERE u.id = ? AND sm.school_id = ? AND sm.status = 'active' LIMIT 1`,
    [req.params.id, req.authenticatedUser.schoolId]
  );
  const teacher = users[0];
  if (!teacher || !['student', 'teacher'].includes(teacher.role)) throw new HttpError(404, 'User account not found.');
  if (teacher.status === 'inactive') throw new HttpError(409, 'Activate this account before creating a setup link.');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const link = await createSetupLink(connection, teacher.id, req.session.account.id);
    await connection.execute(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [req.session.account.id, 'teacher_setup_link_created', JSON.stringify({ teacherId: teacher.id })]
    );
    await connection.commit();
    res.status(201).json({ setupUrl: link, expiresInDays: 7 });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.patch('/users/:id', asyncRoute(async (req, res) => {
  if (req.params.id === req.session.account.id) throw new HttpError(400, 'You cannot edit your own account here.');
  const name = String(req.body.name || '').trim();
  const email = normalizeEmail(req.body.email);
  const accountRole = String(req.body.role || '').toLowerCase();
  const nameError = requiredText(name, 'Name', 120);
  if (nameError) throw new HttpError(400, nameError);
  if (!isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (!['student', 'teacher'].includes(accountRole)) throw new HttpError(400, 'Choose a student or teacher role.');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existingUsers] = await connection.execute(
      `SELECT sm.user_id FROM school_memberships sm
        WHERE sm.user_id = ? AND sm.school_id = ? AND sm.role != ? FOR UPDATE`,
      [req.params.id, req.authenticatedUser.schoolId, 'admin']
    );
    if (!existingUsers.length) throw new HttpError(404, 'User account not found or cannot be changed.');
    const [duplicate] = await connection.execute('SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1', [email, req.params.id]);
    if (duplicate.length) throw new HttpError(409, 'An account with this email already exists.');
    await connection.execute(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, req.params.id]
    );
    await connection.execute(
      `UPDATE school_memberships SET role = ?
        WHERE school_id = ? AND user_id = ?`,
      [accountRole, req.authenticatedUser.schoolId, req.params.id]
    );
    await connection.execute(
      `UPDATE class_memberships cm JOIN classes c ON c.id = cm.class_id
          SET cm.member_role = ?
        WHERE cm.user_id = ? AND c.school_id = ?`,
      [accountRole, req.params.id, req.authenticatedUser.schoolId]
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  const [users] = await pool.execute(
    `SELECT u.id, u.name, u.email, sm.role, u.status
       FROM users u JOIN school_memberships sm ON sm.user_id = u.id
      WHERE u.id = ? AND sm.school_id = ? LIMIT 1`,
    [req.params.id, req.authenticatedUser.schoolId]
  );
  res.json({ user: { ...users[0], className: '—' } });
}));

router.patch('/users/:id/status', asyncRoute(async (req, res) => {
  const status = req.body.status;
  if (!['active', 'inactive'].includes(status)) throw new HttpError(400, 'Status must be active or inactive.');
  if (req.params.id === req.session.account.id) throw new HttpError(400, 'You cannot change your own account status.');
  const [result] = await pool.execute(
    'UPDATE school_memberships SET status = ? WHERE school_id = ? AND user_id = ? AND role != ?',
    [status, req.authenticatedUser.schoolId, req.params.id, 'admin']
  );
  if (!result.affectedRows) throw new HttpError(404, 'User account not found or cannot be changed.');
  res.json({ ok: true, id: req.params.id, status });
}));

router.delete('/users/:id', asyncRoute(async (req, res) => {
  if (req.params.id === req.session.account.id) throw new HttpError(400, 'You cannot delete your own account.');
  const [membership] = await pool.execute(
    `SELECT role FROM school_memberships WHERE school_id = ? AND user_id = ? LIMIT 1`,
    [req.authenticatedUser.schoolId, req.params.id]
  );
  if (!membership.length || membership[0].role === 'admin') throw new HttpError(404, 'User account not found or cannot be removed.');
  const [ownedQuizzes] = await pool.execute(
    'SELECT COUNT(*) AS count FROM quizzes WHERE owner_id = ? AND school_id = ?',
    [req.params.id, req.authenticatedUser.schoolId]
  );
  if (Number(ownedQuizzes[0].count)) throw new HttpError(409, 'This account owns quizzes. Delete or transfer those quizzes before deleting the account.');
  const [createdClasses] = await pool.execute(
    'SELECT COUNT(*) AS count FROM classes WHERE created_by = ? AND school_id = ?',
    [req.params.id, req.authenticatedUser.schoolId]
  );
  if (Number(createdClasses[0].count)) throw new HttpError(409, 'This account created classes. Remove those classes before deleting the account.');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      `DELETE cm FROM class_memberships cm
         JOIN classes c ON c.id = cm.class_id
        WHERE cm.user_id = ? AND c.school_id = ?`,
      [req.params.id, req.authenticatedUser.schoolId]
    );
    const [result] = await connection.execute(
      'DELETE FROM school_memberships WHERE school_id = ? AND user_id = ? AND role != ?',
      [req.authenticatedUser.schoolId, req.params.id, 'admin']
    );
    if (!result.affectedRows) throw new HttpError(404, 'User account not found or cannot be deleted.');
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.status(204).end();
}));

module.exports = router;
