const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const { pool } = require('../db');
const { HttpError, asyncRoute, requireAuth, requireRole } = require('../middleware');
const { requiredText } = require('../validation');

const router = Router();
router.use(requireAuth);

router.get('/', asyncRoute(async (req, res) => {
  const [announcements] = await pool.execute(
    `SELECT a.id, a.title, a.body, a.created_at, u.name AS author_name
       FROM announcements a
       JOIN users u ON u.id = a.created_by
      WHERE a.school_id = ?
      ORDER BY a.created_at DESC
      LIMIT 100`,
    [req.authenticatedUser.schoolId]
  );
  res.json({ announcements });
}));

router.post('/', requireRole('admin', 'teacher'), asyncRoute(async (req, res) => {
  const title = String(req.body.title || '').trim();
  const body = String(req.body.body || '').trim();
  const titleError = requiredText(title, 'Announcement title', 180);
  const bodyError = requiredText(body, 'Announcement message', 10000);
  if (titleError) throw new HttpError(400, titleError);
  if (bodyError) throw new HttpError(400, bodyError);
  const id = randomUUID();
  await pool.execute(
    'INSERT INTO announcements (id, school_id, created_by, title, body) VALUES (?, ?, ?, ?, ?)',
    [id, req.authenticatedUser.schoolId, req.session.account.id, title, body]
  );
  res.status(201).json({
    announcement: {
      id,
      title,
      body,
      author_name: req.authenticatedUser.name,
      created_at: new Date().toISOString()
    }
  });
}));

module.exports = router;
