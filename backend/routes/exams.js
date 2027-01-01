const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const { pool } = require('../db');
const { HttpError, asyncRoute, requireAuth, requireRole } = require('../middleware');
const { calculateScore } = require('../domain/scoring');
const {
  DEFAULT_SECURITY_SETTINGS,
  getEffectiveSettings,
  normalizeSettings,
  saveSettings,
  verifySebConfigRequest
} = require('../domain/exam-security');

const router = Router();
router.use(requireAuth);
const violationTypes = new Set([
  'tab_hidden', 'tab_visible', 'window_blur', 'window_focus', 'fullscreen_exit',
  'page_leave', 'copy_attempt', 'paste_attempt', 'shortcut_attempt'
]);
const countedViolationTypes = new Set(['tab_hidden', 'window_blur', 'fullscreen_exit']);
const descriptions = {
  tab_hidden: 'The quiz tab became hidden.',
  tab_visible: 'The student returned to the quiz tab.',
  window_blur: 'The quiz browser window lost focus.',
  window_focus: 'The quiz browser window regained focus.',
  fullscreen_exit: 'The student exited fullscreen mode.',
  page_leave: 'The student left or navigated away from the exam page.',
  copy_attempt: 'A copy action was attempted during the exam.',
  paste_attempt: 'A paste action was attempted in an exam answer field.',
  shortcut_attempt: 'A restricted browser shortcut was attempted during the exam.'
};

function parseJson(value, fallback = {}) {
  if (typeof value !== 'string') return value || fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

async function getQuizForManagement(quizId, account) {
  const [rows] = await pool.execute(
    'SELECT id, owner_id, school_id FROM quizzes WHERE id = ? AND school_id = ? LIMIT 1',
    [quizId, account.schoolId]
  );
  const quiz = rows[0];
  if (!quiz) throw new HttpError(404, 'Quiz not found.');
  if (account.role === 'teacher' && quiz.owner_id !== account.id) {
    throw new HttpError(403, 'You can only configure security for your own quizzes.');
  }
  return quiz;
}

function toClientSettings(settings) {
  const { sebConfigKey, ...client } = settings;
  return { ...client, hasSebConfigKey: Boolean(sebConfigKey) };
}

router.get('/settings', requireRole('admin'), asyncRoute(async (req, res) => {
  const settings = await getEffectiveSettings(pool, req.authenticatedUser.schoolId);
  res.json({ settings: toClientSettings(settings) });
}));

router.put('/settings', requireRole('admin'), asyncRoute(async (req, res) => {
  const schoolId = req.authenticatedUser.schoolId;
  const current = await getEffectiveSettings(pool, schoolId);
  const settings = normalizeSettings(req.body, current);
  await saveSettings(pool, schoolId, null, settings);
  await pool.execute(
    'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
    [req.session.account.id, 'exam_security_global_updated', JSON.stringify({
      secureModeEnabled: settings.secureModeEnabled,
      fullscreenRequired: settings.fullscreenRequired,
      maxViolations: settings.maxViolations,
      autoSubmitEnabled: settings.autoSubmitEnabled,
      requireSeb: settings.requireSeb
    })]
  );
  res.json({ settings: toClientSettings(settings) });
}));

router.get('/quizzes/:quizId/settings', asyncRoute(async (req, res) => {
  const account = req.authenticatedUser;
  const [rows] = await pool.execute(
    'SELECT id, school_id, owner_id, class_id, status FROM quizzes WHERE id = ? AND school_id = ? LIMIT 1',
    [req.params.quizId, account.schoolId]
  );
  const quiz = rows[0];
  if (!quiz) throw new HttpError(404, 'Quiz not found.');
  if (account.role === 'teacher' && quiz.owner_id !== account.id) throw new HttpError(403, 'You do not have access to this quiz.');
  if (account.role === 'student') {
    if (!quiz.class_id || quiz.status === 'draft') throw new HttpError(403, 'You do not have access to this quiz.');
    const [membership] = await pool.execute(
      'SELECT 1 FROM class_memberships WHERE class_id = ? AND user_id = ? LIMIT 1',
      [quiz.class_id, account.id]
    );
    if (!membership.length) throw new HttpError(403, 'You do not have access to this quiz.');
  }
  const settings = await getEffectiveSettings(pool, account.schoolId, quiz.id);
  res.json({ settings: toClientSettings(settings) });
}));

router.put('/quizzes/:quizId/settings', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const quiz = await getQuizForManagement(req.params.quizId, req.authenticatedUser);
  const base = await getEffectiveSettings(pool, req.authenticatedUser.schoolId);
  const current = await getEffectiveSettings(pool, req.authenticatedUser.schoolId, quiz.id);
  const settings = normalizeSettings(req.body, current || base);
  await saveSettings(pool, req.authenticatedUser.schoolId, quiz.id, settings);
  await pool.execute(
    'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
    [req.session.account.id, 'exam_security_quiz_override_updated', JSON.stringify({ quizId: quiz.id })]
  );
  res.json({ settings: toClientSettings(settings) });
}));

router.get('/monitor/active', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const values = [req.authenticatedUser.schoolId];
  let teacherFilter = '';
  if (req.authenticatedUser.role === 'teacher') {
    teacherFilter = ' AND q.owner_id = ?';
    values.push(req.session.account.id);
  }
  const [sessions] = await pool.execute(
    `SELECT es.id AS session_id, es.attempt_id, es.student_id, es.quiz_id,
            es.started_at, es.violation_count, es.last_activity_type, es.last_activity_at,
            a.status AS attempt_status, a.submitted_at, q.title AS quiz_name,
            q.duration_minutes, q.end_at, u.name AS student_name, u.email AS student_email,
            c.name AS class_name, c.grade_level,
            GREATEST(0, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(),
              LEAST(DATE_ADD(es.started_at, INTERVAL COALESCE(es.duration_minutes, q.duration_minutes) MINUTE), COALESCE(q.end_at, '9999-12-31 23:59:59')))) AS remaining_seconds
       FROM exam_sessions es
       JOIN quiz_attempts a ON a.id = es.attempt_id
       JOIN quizzes q ON q.id = es.quiz_id
       JOIN users u ON u.id = es.student_id
       LEFT JOIN classes c ON c.id = q.class_id
      WHERE q.school_id = ? AND (
        (es.status = 'in_progress' AND a.status = 'in_progress') OR
        (es.status IN ('submitted', 'expired', 'auto_submitted') AND es.submitted_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY))
      ) ${teacherFilter}
      ORDER BY es.started_at DESC LIMIT 500`,
    values
  );
  res.json({ sessions });
}));

router.get('/monitor/:sessionId/violations', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const values = [req.params.sessionId, req.authenticatedUser.schoolId];
  let teacherFilter = '';
  if (req.authenticatedUser.role === 'teacher') {
    teacherFilter = ' AND q.owner_id = ?';
    values.push(req.session.account.id);
  }
  const [sessionRows] = await pool.execute(
    `SELECT es.id, es.student_id, es.quiz_id, es.violation_count, u.name AS student_name,
            q.title AS quiz_name
       FROM exam_sessions es
       JOIN users u ON u.id = es.student_id
       JOIN quizzes q ON q.id = es.quiz_id
      WHERE es.id = ? AND q.school_id = ? ${teacherFilter} LIMIT 1`,
    values
  );
  const session = sessionRows[0];
  if (!session) throw new HttpError(404, 'Exam session not found.');
  const [violations] = await pool.execute(
    `SELECT id, violation_type, description, detected_at, duration_seconds, is_violation
       FROM exam_violations WHERE session_id = ? ORDER BY detected_at ASC, id ASC`,
    [session.id]
  );
  res.json({ session, violations });
}));

router.post('/attempts/:attemptId/events', requireRole('student'), asyncRoute(async (req, res) => {
  const eventType = String(req.body.type || '');
  if (!violationTypes.has(eventType)) throw new HttpError(400, 'Unsupported exam activity event.');
  const durationSeconds = Math.max(0, Math.min(3600, Math.floor(Number(req.body.durationSeconds) || 0)));
  const connection = await pool.getConnection();
  let response;
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT a.id AS attempt_id, a.quiz_id, a.status AS attempt_status, a.started_at,
              COALESCE(es.duration_minutes, q.duration_minutes) AS duration_minutes, q.end_at, q.school_id, es.id AS session_id,
              es.status AS session_status, es.violation_count
         FROM quiz_attempts a
         JOIN quizzes q ON q.id = a.quiz_id
         JOIN exam_sessions es ON es.attempt_id = a.id
        WHERE a.id = ? AND a.student_id = ? AND q.school_id = ?
        FOR UPDATE`,
      [req.params.attemptId, req.session.account.id, req.authenticatedUser.schoolId]
    );
    const current = rows[0];
    if (!current) throw new HttpError(404, 'Exam session not found.');
    if (current.attempt_status !== 'in_progress' || current.session_status !== 'in_progress') {
      throw new HttpError(409, 'This exam session is already closed.');
    }
    const deadline = Math.min(
      new Date(current.started_at).getTime() + Number(current.duration_minutes) * 60000,
      current.end_at ? new Date(current.end_at).getTime() : Number.POSITIVE_INFINITY
    );
    if (Date.now() > deadline) throw new HttpError(409, 'The exam time limit has ended.');

    const settings = await getEffectiveSettings(connection, current.school_id, current.quiz_id);
    if (settings.requireSeb && !verifySebConfigRequest(req, settings)) {
      throw new HttpError(403, 'This quiz requires the configured Safe Exam Browser. Open the exam using its approved SEB configuration.');
    }
    if (!settings.secureModeEnabled) {
      response = { ok: true, violationCount: Number(current.violation_count), warningLevel: 0, autoSubmitted: false };
      await connection.commit();
      res.json(response);
      return;
    }

    const monitoringAllowed = !(
      (['tab_hidden', 'tab_visible'].includes(eventType) && !settings.tabMonitoringEnabled) ||
      (['window_blur', 'window_focus'].includes(eventType) && !settings.focusMonitoringEnabled) ||
      (eventType === 'fullscreen_exit' && !settings.fullscreenRequired)
    );
    if (!monitoringAllowed) {
      await connection.commit();
      res.json({ ok: true, violationCount: Number(current.violation_count), warningLevel: 0, autoSubmitted: false, ignored: true });
      return;
    }
    const isViolation = countedViolationTypes.has(eventType);
    // Leave-page activity is audited but not counted: browsers commonly emit it alongside tab/focus events.
    // Tab-hidden and window-blur often describe the same switch. Keep both in the audit trail but count one transition.
    const [recent] = await connection.execute(
      `SELECT violation_type FROM exam_violations
        WHERE session_id = ?
          AND detected_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 SECOND)
          AND (violation_type = ? OR (? IN ('tab_hidden', 'window_blur') AND violation_type IN ('tab_hidden', 'window_blur')))
        ORDER BY id DESC LIMIT 5`,
      [current.session_id, eventType, eventType]
    );
    const duplicateSameType = recent.some((item) => item.violation_type === eventType);
    const pairedTransition = ['tab_hidden', 'window_blur'].includes(eventType) &&
      recent.some((item) => ['tab_hidden', 'window_blur'].includes(item.violation_type) && item.violation_type !== eventType);
    const countThisEvent = isViolation && !duplicateSameType && !pairedTransition;
    let nextCount = Number(current.violation_count);
    if (!duplicateSameType) {
      await connection.execute(
        `INSERT INTO exam_violations
          (session_id, student_id, quiz_id, violation_type, description, detected_at, duration_seconds, is_violation)
         VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), ?, ?)`,
        [current.session_id, req.session.account.id, current.quiz_id, eventType,
          String(req.body.description || descriptions[eventType]).slice(0, 500), durationSeconds, countThisEvent ? 1 : 0]
      );
      if (countThisEvent) nextCount += 1;
    }
    await connection.execute(
      `UPDATE exam_sessions
          SET violation_count = ?, last_activity_type = ?, last_activity_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
        WHERE id = ?`,
      [nextCount, eventType, current.session_id]
    );

    let autoSubmitted = false;
    let result = null;
    if (countThisEvent && settings.autoSubmitEnabled && nextCount >= settings.maxViolations) {
      const [questionRows] = await connection.execute(
        'SELECT id, question_type, question_data, points FROM quiz_questions WHERE quiz_id = ? ORDER BY position',
        [current.quiz_id]
      );
      const [answerRows] = await connection.execute(
        'SELECT question_id, response FROM attempt_answers WHERE attempt_id = ?',
        [current.attempt_id]
      );
      const answerMap = Object.fromEntries(answerRows.map((answer) => [answer.question_id, parseJson(answer.response, answer.response)]));
      const questions = questionRows.map((question) => ({
        ...question,
        question_data: parseJson(question.question_data, {})
      }));
      const { score, maximum } = calculateScore(questions, answerMap);
      const manualReviewNeeded = questions.some((question) => question.question_type === 'essay' &&
        typeof answerMap[question.id] === 'string' && answerMap[question.id].trim().length > 0);
      await connection.execute(
        `UPDATE quiz_attempts
            SET status = 'submitted', submitted_at = UTC_TIMESTAMP(), score = ?, max_score = ?, manual_review_needed = ?
          WHERE id = ? AND status = 'in_progress'`,
        [score, maximum, manualReviewNeeded ? 1 : 0, current.attempt_id]
      );
      await connection.execute(
        `UPDATE exam_sessions
            SET status = 'auto_submitted', submitted_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
          WHERE id = ? AND status = 'in_progress'`,
        [current.session_id]
      );
      autoSubmitted = true;
      result = { attemptId: current.attempt_id, status: 'submitted', score, maximum, manualReviewNeeded };
    }

    await connection.commit();
    response = {
      ok: true,
      violationCount: nextCount,
      maxViolations: settings.maxViolations,
      warningLevel: countThisEvent ? (nextCount >= settings.maxViolations ? 3 : nextCount >= 2 ? 2 : 1) : 0,
      warningMessage: settings.warningMessage,
      autoSubmitted,
      result
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json(response);
}));

module.exports = router;
