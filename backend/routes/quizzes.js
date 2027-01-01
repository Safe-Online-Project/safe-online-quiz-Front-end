const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const { pool } = require('../db');
const { HttpError, asyncRoute, requireAuth, requireRole } = require('../middleware');
const { calculateScore, publicQuestion } = require('../domain/scoring');
const { requiredText } = require('../validation');
const { getEffectiveSettings, verifySebConfigRequest } = require('../domain/exam-security');

function parseStoredJson(value, fallback = null) {
  if (typeof value !== 'string') return value ?? fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

function hasEssayResponse(questionRows, responses) {
  return questionRows.some((question) => question.question_type === 'essay' &&
    typeof responses[question.id] === 'string' && responses[question.id].trim().length > 0);
}

function validateAttemptResponse(question, response) {
  const data = parseStoredJson(question.question_data, {});
  const options = Array.isArray(data.options) ? data.options : [];
  const invalid = () => { throw new HttpError(400, 'An answer does not match the expected format for its question.'); };
  if (Buffer.byteLength(JSON.stringify(response)) > 25000) invalid();

  if (['multiple_choice', 'image_based', 'audio_based'].includes(question.question_type)) {
    if (!Number.isInteger(response) || response < 0 || response >= options.length) invalid();
  } else if (question.question_type === 'multiple_select') {
    if (!Array.isArray(response) || response.length > options.length ||
        response.some((value) => !Number.isInteger(value) || value < 0 || value >= options.length) ||
        new Set(response).size !== response.length) invalid();
  } else if (question.question_type === 'true_false') {
    if (typeof response !== 'boolean') invalid();
  } else if (['fill_blank', 'short_answer'].includes(question.question_type)) {
    if (typeof response !== 'string' || response.length > 500) invalid();
  } else if (question.question_type === 'essay') {
    const maxLength = Number(data.maxLength) || 5000;
    if (typeof response !== 'string' || response.length > maxLength) invalid();
  } else if (question.question_type === 'ordering') {
    const items = Array.isArray(data.items) ? data.items : [];
    const values = new Set(items);
    if (!Array.isArray(response) || response.length > items.length ||
        response.some((value) => typeof value !== 'string' || !values.has(value)) ||
        new Set(response).size !== response.length) invalid();
  } else if (question.question_type === 'matching') {
    const pairs = Array.isArray(data.pairs) ? data.pairs : [];
    if (!response || typeof response !== 'object' || Array.isArray(response)) invalid();
    const allowed = new Set(pairs.map((pair) => pair.right));
    const selected = Object.values(response).filter((value) => value !== null && value !== undefined && value !== '');
    if (Object.keys(response).some((key) => !/^\d+$/.test(key) || Number(key) >= pairs.length) ||
        selected.some((value) => typeof value !== 'string' || !allowed.has(value)) ||
        new Set(selected).size !== selected.length) invalid();
  }
}

const router = Router();
const questionTypes = new Set([
  'multiple_choice',
  'multiple_select',
  'true_false',
  'fill_blank',
  'short_answer',
  'matching',
  'essay',
  'ordering',
  'image_based',
  'audio_based'
]);

function parseQuestionData(question) {
  const data = question.data || question.question_data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'Each question must include structured question data.');
  }
  return data;
}

function parseSchedule(startValue, endValue) {
  const normalize = (value, label) => {
    if (value === undefined || value === null || value === '') return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new HttpError(400, `${label} must be a valid date and time.`);
    return date.toISOString().slice(0, 19).replace('T', ' ');
  };
  const startAt = normalize(startValue, 'Start time');
  const endAt = normalize(endValue, 'End time');
  if (startAt && endAt && new Date(endAt) <= new Date(startAt)) {
    throw new HttpError(400, 'The end time must be after the start time.');
  }
  return { startAt, endAt };
}

function validateQuestions(questions, allowEmpty = false) {
  if (!Array.isArray(questions) || (!allowEmpty && questions.length < 1) || questions.length > 200) {
    throw new HttpError(400, allowEmpty ? 'A quiz can contain at most 200 questions.' : 'A quiz must contain between 1 and 200 questions.');
  }
  return questions.map((question, index) => {
    const type = String(question.type || question.question_type || '');
    if (!questionTypes.has(type)) throw new HttpError(400, `Question ${index + 1} has an unsupported type.`);
    const prompt = String(question.prompt || question.text || '').trim();
    if (!prompt || prompt.length > 10000) throw new HttpError(400, `Question ${index + 1} needs a prompt.`);
    const points = Number(question.points ?? 1);
    if (!Number.isFinite(points) || points <= 0 || points > 1000) throw new HttpError(400, `Question ${index + 1} has invalid points.`);
    const data = parseQuestionData(question);

    if (['multiple_choice', 'multiple_select'].includes(type)) {
      if (!Array.isArray(data.options) || data.options.length < 2 || data.options.length > 20) {
        throw new HttpError(400, `Question ${index + 1} needs 2 to 20 options.`);
      }
      if (data.options.some((option) => !option || typeof option.text !== 'string' || !option.text.trim() || option.text.length > 500)) {
        throw new HttpError(400, `Question ${index + 1} has an empty or overly long answer option.`);
      }
      if (!data.options.some((option) => option.isCorrect === true)) {
        throw new HttpError(400, `Question ${index + 1} must have a correct option.`);
      }
      if (type === 'multiple_choice' && data.options.filter((option) => option.isCorrect === true).length !== 1) {
        throw new HttpError(400, `Question ${index + 1} must have exactly one correct option.`);
      }
    } else if (type === 'true_false') {
      if (![true, false, 'true', 'false'].includes(data.correctValue)) {
        throw new HttpError(400, `Question ${index + 1} must have a true/false answer.`);
      }
    } else if (['fill_blank', 'short_answer'].includes(type)) {
      if (!Array.isArray(data.acceptedAnswers) || data.acceptedAnswers.length < 1 || data.acceptedAnswers.length > 20 ||
          data.acceptedAnswers.some((answer) => typeof answer !== 'string' || !answer.trim() || answer.length > 500)) {
        throw new HttpError(400, `Question ${index + 1} must have 1 to 20 valid accepted answers (500 characters maximum each).`);
      }
    } else if (type === 'matching') {
      if (!Array.isArray(data.pairs) || data.pairs.length < 2 || data.pairs.length > 20 ||
          data.pairs.some((pair) => !pair || !String(pair.left || '').trim() || !String(pair.right || '').trim() ||
            String(pair.left).length > 160 || String(pair.right).length > 160) ||
          new Set(data.pairs.map((pair) => String(pair.right).trim().toLocaleLowerCase())).size !== data.pairs.length) {
        throw new HttpError(400, `Question ${index + 1} must have 2 to 20 complete matching pairs with unique right-side answers (160 characters maximum).`);
      }
    } else if (type === 'ordering') {
      if (!Array.isArray(data.items) || data.items.length < 2 || data.items.length > 20 ||
          data.items.some((item) => typeof item !== 'string' || !item.trim() || item.length > 500) ||
          new Set(data.items.map((item) => item.trim().toLocaleLowerCase())).size !== data.items.length) {
        throw new HttpError(400, `Question ${index + 1} must have 2 to 20 unique ordering items (500 characters maximum each).`);
      }
    } else if (type === 'essay') {
      const maxLength = Number(data.maxLength ?? 5000);
      if (!Number.isInteger(maxLength) || maxLength < 100 || maxLength > 20000) {
        throw new HttpError(400, `Question ${index + 1} essay length must be between 100 and 20,000 characters.`);
      }
      data.maxLength = maxLength;
    } else if (type === 'image_based' || type === 'audio_based') {
      const mediaUrl = String(data.mediaUrl || '').trim();
      let validMediaUrl = false;
      try {
        const parsed = new URL(mediaUrl, 'https://safequiz.local');
        validMediaUrl = (parsed.protocol === 'https:' && !parsed.username && !parsed.password) || mediaUrl.startsWith('/');
      } catch { validMediaUrl = false; }
      if (!validMediaUrl || mediaUrl.length > 1000) throw new HttpError(400, `Question ${index + 1} needs a valid HTTPS media URL or a local path.`);
      if (!Array.isArray(data.options) || data.options.length < 2 || data.options.length > 20 ||
          data.options.some((option) => !option || typeof option.text !== 'string' || !option.text.trim() || option.text.length > 500) ||
          data.options.filter((option) => option.isCorrect === true).length !== 1) {
        throw new HttpError(400, `Question ${index + 1} media questions need 2 to 20 options and exactly one correct answer.`);
      }
    }

    return { type, prompt, points, data, position: index + 1 };
  });
}

async function getQuizAccess(quizId, account, connection = pool) {
  const [rows] = await connection.execute(
    'SELECT * FROM quizzes WHERE id = ? AND school_id = ? LIMIT 1',
    [quizId, account.schoolId]
  );
  const quiz = rows[0];
  if (!quiz) throw new HttpError(404, 'Quiz not found.');
  if (account.role === 'admin') return quiz;
  if (account.role === 'teacher' && quiz.owner_id === account.id) return quiz;
  if (account.role === 'student' && quiz.class_id) {
    const [memberships] = await connection.execute(
      'SELECT 1 FROM class_memberships WHERE class_id = ? AND user_id = ? LIMIT 1',
      [quiz.class_id, account.id]
    );
    if (memberships.length && quiz.status !== 'draft') return quiz;
  }
  throw new HttpError(403, 'You do not have access to this quiz.');
}

async function canAssignQuizToClass(classId, account) {
  const [rows] = account.role === 'admin'
    ? await pool.execute('SELECT id FROM classes WHERE id = ? AND school_id = ? AND status = ? LIMIT 1', [classId, account.schoolId, 'active'])
    : await pool.execute(
      `SELECT 1 FROM class_memberships m
        JOIN classes c ON c.id = m.class_id
        WHERE m.class_id = ? AND c.school_id = ? AND m.user_id = ? AND m.member_role = 'teacher'
        LIMIT 1`,
      [classId, account.schoolId, account.id]
    );
  return rows.length > 0;
}

async function saveQuestions(connection, quizId, questions) {
  const validated = validateQuestions(questions, true);
  for (const question of validated) {
    await connection.execute(
      `INSERT INTO quiz_questions (id, quiz_id, question_type, prompt, question_data, points, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), quizId, question.type, question.prompt, JSON.stringify(question.data), question.points, question.position]
    );
  }
}

function publicQuiz(quiz, questions, role, securitySettings = null) {
  const includeAnswers = role !== 'student';
  return {
    id: quiz.id,
    title: quiz.title,
    subject: quiz.subject,
    description: quiz.description,
    durationMinutes: quiz.duration_minutes,
    startAt: quiz.start_at,
    endAt: quiz.end_at,
    status: quiz.status,
    passingScore: Number(quiz.passing_score),
    maxAttempts: quiz.max_attempts,
    shuffleQuestions: Boolean(quiz.shuffle_questions),
    questions: questions.map((question) => {
      const data = typeof question.question_data === 'string' ? JSON.parse(question.question_data) : question.question_data;
      const normalized = { ...question, question_data: data };
      return includeAnswers
        ? { id: question.id, type: question.question_type, prompt: question.prompt, points: Number(question.points), position: question.position, data }
        : publicQuestion(normalized, securitySettings || {});
    })
  };
}

router.use(requireAuth);

router.get('/', asyncRoute(async (req, res) => {
  let sql = `SELECT q.id, q.title, q.subject, q.description, q.duration_minutes, q.start_at, q.end_at,
                    CASE
                      WHEN q.status = 'draft' THEN 'draft'
                      WHEN q.end_at IS NOT NULL AND q.end_at <= UTC_TIMESTAMP() THEN 'expired'
                      WHEN q.start_at IS NOT NULL AND q.start_at > UTC_TIMESTAMP() THEN 'upcoming'
                      WHEN q.status IN ('upcoming', 'available') THEN 'available'
                      ELSE q.status
                    END AS status, q.passing_score, q.max_attempts, q.owner_id, q.class_id,
                    q.shuffle_questions, u.name AS teacher_name, c.name AS class_name,
                    COUNT(DISTINCT qq.id) AS question_count
               FROM quizzes q
               JOIN users u ON u.id = q.owner_id
               LEFT JOIN classes c ON c.id = q.class_id
               LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id`;
  const values = [req.authenticatedUser.schoolId];
  if (req.authenticatedUser.role === 'teacher') {
    sql += ' WHERE q.school_id = ? AND q.owner_id = ?';
    values.push(req.session.account.id);
  } else if (req.authenticatedUser.role === 'student') {
    sql += ` WHERE q.school_id = ? AND q.status != 'draft'
               AND q.class_id IN (SELECT class_id FROM class_memberships WHERE user_id = ?)`;
    values.push(req.session.account.id);
  } else {
    sql += ' WHERE q.school_id = ?';
  }
  sql += ' GROUP BY q.id, u.name, c.name ORDER BY q.start_at DESC LIMIT 500';
  const [quizzes] = await pool.execute(sql, values);
  if (req.query.includeQuestions === '1' && ['teacher', 'admin'].includes(req.authenticatedUser.role) && quizzes.length) {
    const ids = quizzes.map((quiz) => quiz.id);
    const [questions] = await pool.query(
      `SELECT id, quiz_id, question_type, prompt, question_data, points, position
         FROM quiz_questions WHERE quiz_id IN (${ids.map(() => '?').join(',')})
        ORDER BY quiz_id, position`,
      ids
    );
    const grouped = new Map(ids.map((id) => [id, []]));
    for (const question of questions) grouped.get(question.quiz_id).push(question);
    res.json({
      quizzes: quizzes.map((quiz) => ({
        ...quiz,
        questions: publicQuiz(quiz, grouped.get(quiz.id), req.authenticatedUser.role).questions
      }))
    });
    return;
  }
  res.json({ quizzes });
}));

router.get('/results', asyncRoute(async (req, res) => {
  let sql = `SELECT a.id, a.quiz_id, a.student_id, a.status, a.started_at, a.submitted_at, a.score, a.max_score,
                    q.title, q.subject, u.name AS student_name, u.email AS student_email
               FROM quiz_attempts a
               JOIN quizzes q ON q.id = a.quiz_id
               JOIN users u ON u.id = a.student_id`;
  const values = [req.authenticatedUser.schoolId];
  if (req.authenticatedUser.role === 'student') {
    sql += ' WHERE q.school_id = ? AND a.student_id = ?';
    values.push(req.session.account.id);
  } else if (req.authenticatedUser.role === 'teacher') {
    sql += ' WHERE q.school_id = ? AND q.owner_id = ?';
    values.push(req.session.account.id);
  } else {
    sql += ' WHERE q.school_id = ?';
  }
  sql += ' ORDER BY a.started_at DESC LIMIT 1000';
  const [results] = await pool.execute(sql.replace('a.max_score,', 'a.max_score, a.manual_review_needed,'), values);
  res.json({ results });
}));

router.post('/', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const title = String(req.body.title || '').trim();
  const subject = String(req.body.subject || '').trim();
  const titleError = requiredText(title, 'Quiz title', 180);
  const subjectError = requiredText(subject, 'Subject', 120);
  if (titleError) throw new HttpError(400, titleError);
  if (subjectError) throw new HttpError(400, subjectError);
  const duration = Number(req.body.durationMinutes);
  const passingScore = Number(req.body.passingScore ?? 50);
  const maxAttempts = Number(req.body.maxAttempts ?? 1);
  const status = String(req.body.status || 'draft');
  if (!Number.isInteger(duration) || duration < 1 || duration > 600) throw new HttpError(400, 'Duration must be between 1 and 600 minutes.');
  if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > 100) throw new HttpError(400, 'Passing score must be between 0 and 100.');
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 10) throw new HttpError(400, 'Maximum attempts must be between 1 and 10.');
  if (!['draft', 'upcoming', 'available'].includes(status)) throw new HttpError(400, 'Choose a valid quiz status.');

  const classId = req.body.classId ? String(req.body.classId) : null;
  if (classId && !(await canAssignQuizToClass(classId, req.authenticatedUser))) {
    throw new HttpError(403, 'You cannot assign a quiz to this class.');
  }
  const { startAt, endAt } = parseSchedule(req.body.startAt, req.body.endAt);
  if (status !== 'draft' && (!startAt || !endAt)) throw new HttpError(400, 'Published quizzes need both a start time and an end time.');
  const questions = validateQuestions(req.body.questions, status === 'draft');
  const quizId = randomUUID();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      `INSERT INTO quizzes
        (id, school_id, owner_id, class_id, title, subject, description, duration_minutes, start_at, end_at,
         status, passing_score, max_attempts, shuffle_questions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quizId, req.authenticatedUser.schoolId, req.session.account.id, classId, title, subject,
        String(req.body.description || '').slice(0, 10000) || null,
        duration, startAt, endAt, status,
        passingScore, maxAttempts, req.body.shuffleQuestions === true
      ]
    );
    await saveQuestions(connection, quizId, questions);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.status(201).json({ id: quizId, title, subject, status, questionCount: questions.length });
}));

router.get('/:id', asyncRoute(async (req, res) => {
  const quiz = await getQuizAccess(req.params.id, req.authenticatedUser);
  const [questions] = await pool.execute(
    'SELECT id, question_type, prompt, question_data, points, position FROM quiz_questions WHERE quiz_id = ? ORDER BY position',
    [quiz.id]
  );
  const securitySettings = await getEffectiveSettings(pool, req.authenticatedUser.schoolId, quiz.id);
  res.json({ quiz: publicQuiz(quiz, questions, req.authenticatedUser.role, securitySettings) });
}));

router.get('/attempts/:id', requireRole('student'), asyncRoute(async (req, res) => {
  const [attemptRows] = await pool.execute(
    `SELECT a.id, a.quiz_id, a.status, a.started_at, COALESCE(es.duration_minutes, q.duration_minutes) AS duration_minutes, q.end_at, es.id AS session_id, COALESCE(es.violation_count, 0) AS violation_count
       FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
       LEFT JOIN exam_sessions es ON es.attempt_id = a.id
      WHERE a.id = ? AND a.student_id = ? AND q.school_id = ? LIMIT 1`,
    [req.params.id, req.session.account.id, req.authenticatedUser.schoolId]
  );
  const attempt = attemptRows[0];
  if (!attempt) throw new HttpError(404, 'Quiz attempt not found.');
  if (attempt.status !== 'in_progress') throw new HttpError(409, 'This quiz attempt is already closed.');
  const quiz = await getQuizAccess(attempt.quiz_id, req.authenticatedUser);
  const [questions] = await pool.execute(
    'SELECT id, question_type, prompt, question_data, points, position FROM quiz_questions WHERE quiz_id = ? ORDER BY position',
    [attempt.quiz_id]
  );
  const [answers] = await pool.execute(
    'SELECT question_id, response FROM attempt_answers WHERE attempt_id = ?',
    [attempt.id]
  );
  const securitySettings = await getEffectiveSettings(pool, req.authenticatedUser.schoolId, quiz.id);
  res.json({
    attempt: {
      id: attempt.id,
      attemptId: attempt.id,
      startedAt: attempt.started_at,
      durationMinutes: attempt.duration_minutes,
      endAt: attempt.end_at,
      sessionId: attempt.session_id,
      violationCount: Number(attempt.violation_count) || 0
    },
    securitySettings: { ...securitySettings, sebConfigKey: undefined },
    quiz: publicQuiz(quiz, questions, 'student', securitySettings),
    answers: answers.map((answer) => ({
      questionId: answer.question_id,
      response: typeof answer.response === 'string' ? JSON.parse(answer.response) : answer.response
    }))
  });
}));

router.get('/attempts/:id/review', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const [attemptRows] = await pool.execute(
    `SELECT a.id, a.quiz_id, a.status, a.started_at, a.submitted_at, a.score, a.max_score,
            a.manual_review_needed, q.title AS quiz_title, q.owner_id,
            u.name AS student_name, u.email AS student_email
       FROM quiz_attempts a
       JOIN quizzes q ON q.id = a.quiz_id
       JOIN users u ON u.id = a.student_id
      WHERE a.id = ? AND q.school_id = ? LIMIT 1`,
    [req.params.id, req.authenticatedUser.schoolId]
  );
  const attempt = attemptRows[0];
  if (!attempt) throw new HttpError(404, 'Quiz attempt not found.');
  if (req.authenticatedUser.role === 'teacher' && attempt.owner_id !== req.session.account.id) {
    throw new HttpError(403, 'You can only review submissions for your own quizzes.');
  }
  if (!['submitted', 'expired'].includes(attempt.status)) throw new HttpError(409, 'Only submitted exams can be reviewed.');
  const [essays] = await pool.execute(
    `SELECT qn.id AS question_id, qn.prompt, qn.points, aa.response,
            aa.awarded_points, aa.feedback, aa.graded_at
       FROM quiz_questions qn
       LEFT JOIN attempt_answers aa ON aa.question_id = qn.id AND aa.attempt_id = ?
      WHERE qn.quiz_id = ? AND qn.question_type = 'essay'
      ORDER BY qn.position`,
    [attempt.id, attempt.quiz_id]
  );
  res.json({
    attempt: {
      id: attempt.id,
      quizTitle: attempt.quiz_title,
      studentName: attempt.student_name,
      studentEmail: attempt.student_email,
      status: attempt.status,
      score: Number(attempt.score || 0),
      maximum: Number(attempt.max_score || 0),
      manualReviewNeeded: Boolean(attempt.manual_review_needed)
    },
    essays: essays.map((essay) => ({
      questionId: essay.question_id,
      prompt: essay.prompt,
      points: Number(essay.points),
      response: parseStoredJson(essay.response, ''),
      awardedPoints: essay.awarded_points === null ? null : Number(essay.awarded_points),
      feedback: essay.feedback || '',
      gradedAt: essay.graded_at
    }))
  });
}));

router.put('/:id', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const quiz = await getQuizAccess(req.params.id, req.authenticatedUser);
  if (req.authenticatedUser.role === 'teacher' && quiz.owner_id !== req.session.account.id) {
    throw new HttpError(403, 'You can only edit your own quizzes.');
  }
  const title = String(req.body.title || '').trim();
  const subject = String(req.body.subject || '').trim();
  const titleError = requiredText(title, 'Quiz title', 180);
  const subjectError = requiredText(subject, 'Subject', 120);
  if (titleError) throw new HttpError(400, titleError);
  if (subjectError) throw new HttpError(400, subjectError);
  const duration = Number(req.body.durationMinutes);
  if (!Number.isInteger(duration) || duration < 1 || duration > 600) throw new HttpError(400, 'Duration must be between 1 and 600 minutes.');
  const passingScore = Number(req.body.passingScore ?? quiz.passing_score);
  const maxAttempts = Number(req.body.maxAttempts ?? quiz.max_attempts);
  const status = String(req.body.status || quiz.status);
  if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > 100) throw new HttpError(400, 'Passing score must be between 0 and 100.');
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 10) throw new HttpError(400, 'Maximum attempts must be between 1 and 10.');
  if (!['draft', 'upcoming', 'available'].includes(status)) throw new HttpError(400, 'Choose a valid quiz status.');
  const classId = req.body.classId ? String(req.body.classId) : null;
  if (classId && !(await canAssignQuizToClass(classId, req.authenticatedUser))) {
    throw new HttpError(403, 'You cannot assign a quiz to this class.');
  }
  const { startAt, endAt } = parseSchedule(req.body.startAt, req.body.endAt);
  if (status !== 'draft' && (!startAt || !endAt)) throw new HttpError(400, 'Published quizzes need both a start time and an end time.');
  const questions = validateQuestions(req.body.questions, status === 'draft');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('SELECT id FROM quizzes WHERE id = ? AND school_id = ? FOR UPDATE', [quiz.id, req.authenticatedUser.schoolId]);
    const [attempts] = await connection.execute(
      'SELECT id FROM quiz_attempts WHERE quiz_id = ? LIMIT 1 FOR UPDATE',
      [quiz.id]
    );
    if (attempts.length) throw new HttpError(409, 'This quiz has recorded attempts. Duplicate it to make a revised version.');
    await connection.execute(
      `UPDATE quizzes SET title = ?, subject = ?, description = ?, duration_minutes = ?, class_id = ?,
       start_at = ?, end_at = ?, status = ?, passing_score = ?, max_attempts = ?,
       shuffle_questions = ?, updated_at = UTC_TIMESTAMP() WHERE id = ? AND school_id = ?`,
      [
        title, subject, String(req.body.description || '').slice(0, 10000) || null,
        duration, classId, startAt, endAt,
        status, passingScore, maxAttempts, req.body.shuffleQuestions === true, quiz.id, req.authenticatedUser.schoolId
      ]
    );
    await connection.execute('DELETE FROM quiz_questions WHERE quiz_id = ?', [quiz.id]);
    await saveQuestions(connection, quiz.id, questions);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json({ ok: true, id: quiz.id });
}));

router.delete('/:id', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const quiz = await getQuizAccess(req.params.id, req.authenticatedUser);
  if (req.authenticatedUser.role === 'teacher' && quiz.owner_id !== req.session.account.id) {
    throw new HttpError(403, 'You can only delete your own quizzes.');
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [locked] = await connection.execute(
      'SELECT id FROM quizzes WHERE id = ? AND school_id = ? FOR UPDATE',
      [quiz.id, req.authenticatedUser.schoolId]
    );
    if (!locked.length) throw new HttpError(404, 'Quiz not found.');
    const [attempts] = await connection.execute(
      'SELECT COUNT(*) AS count FROM quiz_attempts WHERE quiz_id = ?',
      [quiz.id]
    );
    if (Number(attempts[0].count) > 0) {
      throw new HttpError(409, 'This quiz has recorded attempts and cannot be deleted because that would erase student results.');
    }
    await connection.execute('DELETE FROM quizzes WHERE id = ? AND school_id = ?', [quiz.id, req.authenticatedUser.schoolId]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.status(204).end();
}));

router.post('/:id/attempts', requireRole('student'), asyncRoute(async (req, res) => {
  const quiz = await getQuizAccess(req.params.id, req.authenticatedUser);
  const initialSettings = await getEffectiveSettings(pool, req.authenticatedUser.schoolId, quiz.id);
  if (initialSettings.requireSeb && !verifySebConfigRequest(req, initialSettings)) {
    throw new HttpError(403, 'This quiz requires the configured Safe Exam Browser. Open the exam using its approved SEB configuration.');
  }
  const connection = await pool.getConnection();
  let response;
  try {
    await connection.beginTransaction();
    const [lockedQuizzes] = await connection.execute(
      'SELECT id, status, start_at, end_at, duration_minutes, max_attempts FROM quizzes WHERE id = ? AND school_id = ? FOR UPDATE',
      [quiz.id, req.authenticatedUser.schoolId]
    );
    const currentQuiz = lockedQuizzes[0];
    if (!currentQuiz) throw new HttpError(404, 'Quiz not found.');
    const [questionCounts] = await connection.execute('SELECT COUNT(*) AS count FROM quiz_questions WHERE quiz_id = ?', [quiz.id]);
    if (!Number(questionCounts[0].count)) throw new HttpError(409, 'This quiz does not have any questions yet.');
    const [activeAttempts] = await connection.execute(
      `SELECT a.id, a.started_at, es.duration_minutes FROM quiz_attempts a
        LEFT JOIN exam_sessions es ON es.attempt_id = a.id
        WHERE a.quiz_id = ? AND a.student_id = ? AND a.status = 'in_progress'
        ORDER BY a.started_at DESC LIMIT 1 FOR UPDATE`,
      [quiz.id, req.session.account.id]
    );
    if (activeAttempts.length) {
      const resumedDuration = Number(activeAttempts[0].duration_minutes) || Number(initialSettings.examDurationMinutes) || Number(currentQuiz.duration_minutes);
      response = {
        attemptId: activeAttempts[0].id,
        startedAt: activeAttempts[0].started_at,
        durationMinutes: resumedDuration,
        endAt: currentQuiz.end_at,
        resumed: true
      };
      await connection.execute(
        `INSERT INTO exam_sessions (id, attempt_id, student_id, quiz_id, started_at, duration_minutes)
         SELECT ?, a.id, a.student_id, a.quiz_id, a.started_at, ? FROM quiz_attempts a
         WHERE a.id = ? ON DUPLICATE KEY UPDATE duration_minutes = COALESCE(duration_minutes, VALUES(duration_minutes))`,
        [randomUUID(), resumedDuration, activeAttempts[0].id]
      );
    } else {
      const now = Date.now();
      if (!['available', 'upcoming'].includes(currentQuiz.status) ||
          (currentQuiz.start_at && new Date(currentQuiz.start_at).getTime() > now) ||
          (currentQuiz.end_at && new Date(currentQuiz.end_at).getTime() < now)) {
        throw new HttpError(409, 'This quiz is not currently available.');
      }
      const [attempts] = await connection.execute(
        'SELECT COUNT(*) AS count FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?',
        [quiz.id, req.session.account.id]
      );
      if (Number(attempts[0].count) >= currentQuiz.max_attempts) throw new HttpError(409, 'You have used all allowed attempts for this quiz.');
      const attemptId = randomUUID();
      const effectiveDuration = Number(initialSettings.examDurationMinutes) || Number(currentQuiz.duration_minutes);
      await connection.execute(
        'INSERT INTO quiz_attempts (id, quiz_id, student_id) VALUES (?, ?, ?)',
        [attemptId, quiz.id, req.session.account.id]
      );
      await connection.execute(
        'INSERT INTO exam_sessions (id, attempt_id, student_id, quiz_id, duration_minutes) VALUES (?, ?, ?, ?, ?)',
        [randomUUID(), attemptId, req.session.account.id, quiz.id, effectiveDuration]
      );
      const [createdAttempts] = await connection.execute('SELECT started_at FROM quiz_attempts WHERE id = ?', [attemptId]);
      response = {
        attemptId,
        startedAt: createdAttempts[0].started_at,
        durationMinutes: effectiveDuration,
        endAt: currentQuiz.end_at,
        resumed: false
      };
    }
    response.securitySettings = { ...initialSettings, sebConfigKey: undefined };
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.status(response.resumed ? 200 : 201).json(response);
}));

router.put('/attempts/:id/answers', requireRole('student'), asyncRoute(async (req, res) => {
  const responses = req.body.responses;
  if (!Array.isArray(responses) || responses.length > 200) throw new HttpError(400, 'Provide a valid list of quiz answers.');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [attemptRows] = await connection.execute(
      `SELECT a.id, a.quiz_id, a.status, a.started_at, COALESCE(es.duration_minutes, q.duration_minutes) AS duration_minutes, q.end_at, es.id AS session_id
         FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
         LEFT JOIN exam_sessions es ON es.attempt_id = a.id
        WHERE a.id = ? AND a.student_id = ? AND q.school_id = ?
        FOR UPDATE`,
      [req.params.id, req.session.account.id, req.authenticatedUser.schoolId]
    );
    const attempt = attemptRows[0];
    if (!attempt) throw new HttpError(404, 'Quiz attempt not found.');
    if (attempt.status !== 'in_progress') throw new HttpError(409, 'This quiz attempt is already closed.');
    const securitySettings = await getEffectiveSettings(connection, req.authenticatedUser.schoolId, attempt.quiz_id);
    if (securitySettings.requireSeb && !verifySebConfigRequest(req, securitySettings)) {
      throw new HttpError(403, 'This quiz requires the configured Safe Exam Browser. Open the exam using its approved SEB configuration.');
    }
    const durationDeadline = new Date(attempt.started_at).getTime() + attempt.duration_minutes * 60000;
    const scheduleDeadline = attempt.end_at ? new Date(attempt.end_at).getTime() : Number.POSITIVE_INFINITY;
    if (Date.now() > Math.min(durationDeadline, scheduleDeadline)) {
      throw new HttpError(409, 'The quiz time limit has ended.');
    }
    for (const item of responses) {
      if (!item || typeof item.questionId !== 'string' ||
          (item.clear !== undefined && typeof item.clear !== 'boolean') ||
          (item.clear !== true && item.response === undefined)) {
        throw new HttpError(400, 'Each answer needs a question ID and a response or clear flag.');
      }
      const [questions] = await connection.execute(
        'SELECT id, question_type, question_data FROM quiz_questions WHERE id = ? AND quiz_id = ? LIMIT 1',
        [item.questionId, attempt.quiz_id]
      );
      if (!questions.length) throw new HttpError(400, 'An answer references a question outside this quiz.');
      if (item.clear === true) {
        await connection.execute(
          'DELETE FROM attempt_answers WHERE attempt_id = ? AND question_id = ?',
          [attempt.id, item.questionId]
        );
        continue;
      }
      validateAttemptResponse(questions[0], item.response);
      await connection.execute(
        `INSERT INTO attempt_answers (attempt_id, question_id, response) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE response = VALUES(response)`,
        [attempt.id, item.questionId, JSON.stringify(item.response)]
      );
    }
    await connection.commit();
    res.json({ ok: true, saved: responses.length });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.put('/attempts/:id/grade', requireRole('teacher', 'admin'), asyncRoute(async (req, res) => {
  const grades = req.body.grades;
  if (!Array.isArray(grades) || grades.length > 200) throw new HttpError(400, 'Provide a valid list of essay grades.');
  const connection = await pool.getConnection();
  let result;
  try {
    await connection.beginTransaction();
    const [attemptRows] = await connection.execute(
      `SELECT a.id, a.quiz_id, a.status, q.owner_id, q.school_id
         FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
        WHERE a.id = ? AND q.school_id = ? FOR UPDATE`,
      [req.params.id, req.authenticatedUser.schoolId]
    );
    const attempt = attemptRows[0];
    if (!attempt) throw new HttpError(404, 'Quiz attempt not found.');
    if (req.authenticatedUser.role === 'teacher' && attempt.owner_id !== req.session.account.id) {
      throw new HttpError(403, 'You can only grade submissions for your own quizzes.');
    }
    if (!['submitted', 'expired'].includes(attempt.status)) throw new HttpError(409, 'Only submitted exams can be graded.');

    const [questions] = await connection.execute(
      `SELECT id, question_type, question_data, points
         FROM quiz_questions WHERE quiz_id = ? ORDER BY position`,
      [attempt.quiz_id]
    );
    const essayById = new Map(questions.filter((question) => question.question_type === 'essay').map((question) => [question.id, question]));
    const [answers] = await connection.execute(
      'SELECT question_id, response, awarded_points FROM attempt_answers WHERE attempt_id = ? FOR UPDATE',
      [attempt.id]
    );
    const answerById = new Map(answers.map((answer) => [answer.question_id, answer]));
    for (const grade of grades) {
      const question = essayById.get(String(grade.questionId || ''));
      const answer = answerById.get(String(grade.questionId || ''));
      const awarded = Number(grade.awardedPoints);
      if (!question || !answer) throw new HttpError(400, 'A grade references an essay question without a submitted answer.');
      if (!Number.isFinite(awarded) || awarded < 0 || awarded > Number(question.points)) {
        throw new HttpError(400, `Essay points must be between 0 and ${Number(question.points)}.`);
      }
      const feedback = String(grade.feedback || '').trim();
      if (feedback.length > 5000) throw new HttpError(400, 'Essay feedback must be 5,000 characters or fewer.');
      await connection.execute(
        `UPDATE attempt_answers
            SET awarded_points = ?, feedback = ?, graded_by = ?, graded_at = UTC_TIMESTAMP()
          WHERE attempt_id = ? AND question_id = ?`,
        [awarded, feedback || null, req.session.account.id, attempt.id, question.id]
      );
    }

    const [latestAnswers] = await connection.execute(
      'SELECT question_id, response, awarded_points FROM attempt_answers WHERE attempt_id = ?',
      [attempt.id]
    );
    const responseMap = Object.fromEntries(latestAnswers.map((answer) => [answer.question_id, parseStoredJson(answer.response)]));
    const preparedQuestions = questions.map((question) => ({
      ...question,
      question_data: parseStoredJson(question.question_data, {})
    }));
    const autoScore = calculateScore(preparedQuestions, responseMap).score;
    const essayScore = latestAnswers.reduce((sum, answer) => {
      const question = essayById.get(answer.question_id);
      return sum + (question && answer.awarded_points !== null ? Number(answer.awarded_points) : 0);
    }, 0);
    const maximum = questions.reduce((sum, question) => sum + Number(question.points || 0), 0);
    const pendingReview = preparedQuestions.some((question) =>
      question.question_type === 'essay' && typeof responseMap[question.id] === 'string' && responseMap[question.id].trim() &&
      (answerById.get(question.id)?.awarded_points === null || answerById.get(question.id)?.awarded_points === undefined) &&
      !grades.some((grade) => grade.questionId === question.id)
    );
    const score = autoScore + essayScore;
    await connection.execute(
      'UPDATE quiz_attempts SET score = ?, max_score = ?, manual_review_needed = ? WHERE id = ?',
      [score, maximum, pendingReview ? 1 : 0, attempt.id]
    );
    await connection.commit();
    result = { attemptId: attempt.id, score, maximum, manualReviewNeeded: pendingReview, percentage: maximum ? Math.round(score / maximum * 100) : 0 };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json(result);
}));

router.post('/attempts/:id/submit', requireRole('student'), asyncRoute(async (req, res) => {
  const connection = await pool.getConnection();
  let result;
  try {
    await connection.beginTransaction();
    const [attemptRows] = await connection.execute(
      `SELECT a.id, a.quiz_id, a.status, a.started_at, COALESCE(es.duration_minutes, q.duration_minutes) AS duration_minutes, q.end_at, es.id AS session_id
         FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
         LEFT JOIN exam_sessions es ON es.attempt_id = a.id
        WHERE a.id = ? AND a.student_id = ? AND q.school_id = ?
        FOR UPDATE`,
      [req.params.id, req.session.account.id, req.authenticatedUser.schoolId]
    );
    const attempt = attemptRows[0];
    if (!attempt) throw new HttpError(404, 'Quiz attempt not found.');
    if (attempt.status !== 'in_progress') throw new HttpError(409, 'This quiz attempt is already closed.');
    const securitySettings = await getEffectiveSettings(connection, req.authenticatedUser.schoolId, attempt.quiz_id);
    if (securitySettings.requireSeb && !verifySebConfigRequest(req, securitySettings)) {
      throw new HttpError(403, 'This quiz requires the configured Safe Exam Browser. Open the exam using its approved SEB configuration.');
    }
    const durationDeadline = new Date(attempt.started_at).getTime() + attempt.duration_minutes * 60000;
    const scheduleDeadline = attempt.end_at ? new Date(attempt.end_at).getTime() : Number.POSITIVE_INFINITY;
    const expired = Date.now() > Math.min(durationDeadline, scheduleDeadline);

    const [questions] = await connection.execute(
      'SELECT id, question_type, prompt, question_data, points, position FROM quiz_questions WHERE quiz_id = ? ORDER BY position',
      [attempt.quiz_id]
    );
    const [answers] = await connection.execute(
      'SELECT question_id, response FROM attempt_answers WHERE attempt_id = ?',
      [attempt.id]
    );
    const responses = Object.fromEntries(answers.map((answer) => [
      answer.question_id,
      typeof answer.response === 'string' ? JSON.parse(answer.response) : answer.response
    ]));
    const preparedQuestions = questions.map((question) => ({
      ...question,
      question_data: typeof question.question_data === 'string' ? JSON.parse(question.question_data) : question.question_data
    }));
    const { score, maximum } = calculateScore(preparedQuestions, responses);
    const manualReviewNeeded = hasEssayResponse(preparedQuestions, responses);
    const status = expired ? 'expired' : 'submitted';
    await connection.execute(
      `UPDATE quiz_attempts
          SET status = ?, submitted_at = UTC_TIMESTAMP(), score = ?, max_score = ?, manual_review_needed = ?
        WHERE id = ? AND status = 'in_progress'`,
      [status, score, maximum, manualReviewNeeded ? 1 : 0, attempt.id]
    );
    await connection.execute(
      `UPDATE exam_sessions SET status = ?, submitted_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
        WHERE attempt_id = ? AND status = 'in_progress'`,
      [status === 'expired' ? 'expired' : 'submitted', attempt.id]
    );
    await connection.commit();
    result = { attemptId: attempt.id, status, score, maximum, manualReviewNeeded, percentage: maximum ? Math.round(score / maximum * 100) : 0 };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json(result);
}));

module.exports = router;
