const { createHash, timingSafeEqual } = require('node:crypto');

const GLOBAL_SCOPE_KEY = '00000000-0000-0000-0000-000000000000';

const DEFAULT_SECURITY_SETTINGS = Object.freeze({
  secureModeEnabled: true,
  fullscreenRequired: true,
  tabMonitoringEnabled: true,
  focusMonitoringEnabled: true,
  maxViolations: 3,
  autoSubmitEnabled: false,
  warningMessage: 'Please stay on the quiz page and remain in fullscreen during this exam.',
  examDurationMinutes: null,
  randomizeQuestions: false,
  randomizeOptions: false,
  questionNavigationEnabled: true,
  allowPreviousQuestions: true,
  requireSeb: false,
  sebConfigKey: '',
  sebStartUrl: '',
  sebAllowedUrls: []
});

function asBoolean(value, fallback) {
  if (value === undefined || value === null) return fallback;
  return value === true || value === 1 || value === '1';
}

function fromRow(row, fallback = DEFAULT_SECURITY_SETTINGS) {
  if (!row) return { ...fallback };
  let allowedUrls = row.seb_allowed_urls;
  if (typeof allowedUrls === 'string') {
    try { allowedUrls = JSON.parse(allowedUrls); } catch { allowedUrls = []; }
  }
  return {
    secureModeEnabled: asBoolean(row.secure_mode_enabled, fallback.secureModeEnabled),
    fullscreenRequired: asBoolean(row.fullscreen_required, fallback.fullscreenRequired),
    tabMonitoringEnabled: asBoolean(row.tab_monitoring_enabled, fallback.tabMonitoringEnabled),
    focusMonitoringEnabled: asBoolean(row.focus_monitoring_enabled, fallback.focusMonitoringEnabled),
    maxViolations: Number(row.max_violations ?? fallback.maxViolations),
    autoSubmitEnabled: asBoolean(row.auto_submit_enabled, fallback.autoSubmitEnabled),
    warningMessage: String(row.warning_message || fallback.warningMessage),
    examDurationMinutes: row.exam_duration_minutes == null ? fallback.examDurationMinutes : Number(row.exam_duration_minutes),
    randomizeQuestions: asBoolean(row.randomize_questions, fallback.randomizeQuestions),
    randomizeOptions: asBoolean(row.randomize_options, fallback.randomizeOptions),
    questionNavigationEnabled: asBoolean(row.question_navigation_enabled, fallback.questionNavigationEnabled),
    allowPreviousQuestions: asBoolean(row.allow_previous_questions, fallback.allowPreviousQuestions),
    requireSeb: asBoolean(row.require_seb, fallback.requireSeb),
    sebConfigKey: String(row.seb_config_key || fallback.sebConfigKey || ''),
    sebStartUrl: String(row.seb_start_url || fallback.sebStartUrl || ''),
    sebAllowedUrls: Array.isArray(allowedUrls) ? allowedUrls : []
  };
}

function toDatabase(settings) {
  return [
    settings.secureModeEnabled ? 1 : 0,
    settings.fullscreenRequired ? 1 : 0,
    settings.tabMonitoringEnabled ? 1 : 0,
    settings.focusMonitoringEnabled ? 1 : 0,
    settings.maxViolations,
    settings.autoSubmitEnabled ? 1 : 0,
    settings.warningMessage,
    settings.examDurationMinutes,
    settings.randomizeQuestions ? 1 : 0,
    settings.randomizeOptions ? 1 : 0,
    settings.questionNavigationEnabled ? 1 : 0,
    settings.allowPreviousQuestions ? 1 : 0,
    settings.requireSeb ? 1 : 0,
    settings.sebConfigKey || null,
    settings.sebStartUrl || null,
    JSON.stringify(settings.sebAllowedUrls || [])
  ];
}

async function ensureGlobalSettings(connection, schoolId) {
  await connection.execute(
    `INSERT INTO exam_security_settings
      (id, school_id, quiz_id, scope_key, secure_mode_enabled, fullscreen_required,
       tab_monitoring_enabled, focus_monitoring_enabled, max_violations, auto_submit_enabled,
       warning_message, randomize_questions, randomize_options, question_navigation_enabled,
       allow_previous_questions, require_seb, seb_allowed_urls)
     VALUES (?, ?, NULL, ?, 1, 1, 1, 1, 3, 0, ?, 0, 0, 1, 1, 0, JSON_ARRAY())
     ON DUPLICATE KEY UPDATE scope_key = VALUES(scope_key)`,
    [require('node:crypto').randomUUID(), schoolId, GLOBAL_SCOPE_KEY, DEFAULT_SECURITY_SETTINGS.warningMessage]
  );
}

async function getEffectiveSettings(connection, schoolId, quizId = null) {
  await ensureGlobalSettings(connection, schoolId);
  const [globalRows] = await connection.execute(
    'SELECT * FROM exam_security_settings WHERE school_id = ? AND scope_key = ? LIMIT 1',
    [schoolId, GLOBAL_SCOPE_KEY]
  );
  const globalSettings = fromRow(globalRows[0]);
  if (!quizId) return globalSettings;
  const [overrideRows] = await connection.execute(
    'SELECT * FROM exam_security_settings WHERE school_id = ? AND quiz_id = ? LIMIT 1',
    [schoolId, quizId]
  );
  return overrideRows.length ? fromRow(overrideRows[0], globalSettings) : globalSettings;
}

function normalizeSettings(input, base = DEFAULT_SECURITY_SETTINGS) {
  const result = { ...base };
  const boolFields = [
    ['secureModeEnabled', 'secureModeEnabled'],
    ['fullscreenRequired', 'fullscreenRequired'],
    ['tabMonitoringEnabled', 'tabMonitoringEnabled'],
    ['focusMonitoringEnabled', 'focusMonitoringEnabled'],
    ['autoSubmitEnabled', 'autoSubmitEnabled'],
    ['randomizeQuestions', 'randomizeQuestions'],
    ['randomizeOptions', 'randomizeOptions'],
    ['questionNavigationEnabled', 'questionNavigationEnabled'],
    ['allowPreviousQuestions', 'allowPreviousQuestions'],
    ['requireSeb', 'requireSeb']
  ];
  for (const [field, key] of boolFields) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      if (typeof input[field] !== 'boolean') {
        const error = new Error(`${field} must be true or false.`);
        error.status = 400;
        throw error;
      }
      result[key] = input[field];
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, 'maxViolations')) {
    const value = Number(input.maxViolations);
    if (!Number.isInteger(value) || value < 1 || value > 20) {
      const error = new Error('Maximum violations must be between 1 and 20.');
      error.status = 400;
      throw error;
    }
    result.maxViolations = value;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'examDurationMinutes')) {
    const value = input.examDurationMinutes === null || input.examDurationMinutes === '' ? null : Number(input.examDurationMinutes);
    if (value !== null && (!Number.isInteger(value) || value < 1 || value > 600)) {
      const error = new Error('Exam duration override must be between 1 and 600 minutes.');
      error.status = 400;
      throw error;
    }
    result.examDurationMinutes = value;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'warningMessage')) {
    const value = String(input.warningMessage || '').trim();
    if (!value || value.length > 500) {
      const error = new Error('Warning message must contain 1 to 500 characters.');
      error.status = 400;
      throw error;
    }
    result.warningMessage = value;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'sebConfigKey')) {
    const value = String(input.sebConfigKey || '').trim();
    if (value.length > 128) {
      const error = new Error('SEB Config Key must be 128 characters or fewer.');
      error.status = 400;
      throw error;
    }
    result.sebConfigKey = value;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'sebStartUrl')) {
    const value = String(input.sebStartUrl || '').trim();
    if (value && (!/^https:\/\//i.test(value) || value.length > 500)) {
      const error = new Error('SEB start URL must be a valid HTTPS URL.');
      error.status = 400;
      throw error;
    }
    result.sebStartUrl = value;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'sebAllowedUrls')) {
    const urls = input.sebAllowedUrls;
    if (!Array.isArray(urls) || urls.length > 30 || urls.some((url) => typeof url !== 'string' || url.length > 500 || !/^https:\/\//i.test(url))) {
      const error = new Error('SEB allowed URLs must be a list of up to 30 HTTPS URLs.');
      error.status = 400;
      throw error;
    }
    result.sebAllowedUrls = urls.map((url) => url.trim()).filter(Boolean);
  }
  if (result.requireSeb && !result.sebConfigKey) {
    const error = new Error('Enter an SEB Config Key before requiring Safe Exam Browser.');
    error.status = 400;
    throw error;
  }
  return result;
}

async function saveSettings(connection, schoolId, quizId, settings) {
  const scopeKey = quizId || GLOBAL_SCOPE_KEY;
  const values = toDatabase(settings);
  await connection.execute(
    `INSERT INTO exam_security_settings
      (id, school_id, quiz_id, scope_key, secure_mode_enabled, fullscreen_required,
       tab_monitoring_enabled, focus_monitoring_enabled, max_violations, auto_submit_enabled,
       warning_message, exam_duration_minutes, randomize_questions, randomize_options,
       question_navigation_enabled, allow_previous_questions, require_seb, seb_config_key, seb_start_url, seb_allowed_urls)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       quiz_id = VALUES(quiz_id), secure_mode_enabled = VALUES(secure_mode_enabled),
       fullscreen_required = VALUES(fullscreen_required), tab_monitoring_enabled = VALUES(tab_monitoring_enabled),
       focus_monitoring_enabled = VALUES(focus_monitoring_enabled), max_violations = VALUES(max_violations),
       auto_submit_enabled = VALUES(auto_submit_enabled), warning_message = VALUES(warning_message),
       exam_duration_minutes = VALUES(exam_duration_minutes), randomize_questions = VALUES(randomize_questions),
       randomize_options = VALUES(randomize_options), question_navigation_enabled = VALUES(question_navigation_enabled),
       allow_previous_questions = VALUES(allow_previous_questions), require_seb = VALUES(require_seb),
       seb_config_key = VALUES(seb_config_key), seb_start_url = VALUES(seb_start_url), seb_allowed_urls = VALUES(seb_allowed_urls), updated_at = UTC_TIMESTAMP()`,
    [require('node:crypto').randomUUID(), schoolId, quizId, scopeKey, ...values]
  );
}

function safeHashCompare(received, expected) {
  if (!/^[a-f0-9]{64}$/i.test(received || '') || !/^[a-f0-9]{64}$/i.test(expected || '')) return false;
  const left = Buffer.from(received, 'hex');
  const right = Buffer.from(expected, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

function verifySebConfigRequest(req, settings) {
  if (!settings.requireSeb) return true;
  if (!settings.sebConfigKey) return false;

  // Classic SEB: the hash is specific to the URL of each HTTP request.
  const classicHash = String(req.get('X-SafeExamBrowser-ConfigKeyHash') || '').trim().toLowerCase();
  const requestedUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`.split('#')[0];
  const classicExpected = createHash('sha256').update(`${requestedUrl}${settings.sebConfigKey}`).digest('hex');
  if (safeHashCompare(classicHash, classicExpected)) return true;

  // Modern SEB WebKit: the JavaScript API exposes the Config Key hash for the current page URL.
  const jsHash = String(req.get('X-SafeExamBrowser-JS-ConfigKeyHash') || '').trim().toLowerCase();
  const pageUrlHeader = String(req.get('X-SafeExamBrowser-Page-URL') || '').trim();
  if (!pageUrlHeader || !jsHash) return false;
  try {
    const pageUrl = new URL(pageUrlHeader);
    const expectedOrigin = `${req.protocol}://${req.get('host')}`;
    if (pageUrl.origin !== expectedOrigin || pageUrl.protocol !== 'https:') return false;
    pageUrl.hash = '';
    const jsExpected = createHash('sha256').update(`${pageUrl.toString()}${settings.sebConfigKey}`).digest('hex');
    return safeHashCompare(jsHash, jsExpected);
  } catch {
    return false;
  }
}

module.exports = {
  DEFAULT_SECURITY_SETTINGS,
  GLOBAL_SCOPE_KEY,
  getEffectiveSettings,
  normalizeSettings,
  saveSettings,
  verifySebConfigRequest
};
