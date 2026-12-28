const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const {
  DEFAULT_SECURITY_SETTINGS,
  normalizeSettings,
  verifySebConfigRequest
} = require('../domain/exam-security');

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

test('normalizes secure exam settings and preserves safe defaults', () => {
  const settings = normalizeSettings({
    secureModeEnabled: true,
    fullscreenRequired: false,
    maxViolations: 4,
    autoSubmitEnabled: false,
    examDurationMinutes: 45
  });
  assert.equal(settings.secureModeEnabled, true);
  assert.equal(settings.fullscreenRequired, false);
  assert.equal(settings.maxViolations, 4);
  assert.equal(settings.autoSubmitEnabled, false);
  assert.equal(settings.examDurationMinutes, 45);
  assert.equal(settings.focusMonitoringEnabled, DEFAULT_SECURITY_SETTINGS.focusMonitoringEnabled);
});

test('rejects invalid violation thresholds and non-boolean flags', () => {
  assert.throws(() => normalizeSettings({ maxViolations: 0 }), /between 1 and 20/);
  assert.throws(() => normalizeSettings({ tabMonitoringEnabled: 'yes' }), /true or false/);
});

test('requires an SEB Config Key before Safe Exam Browser can be mandatory', () => {
  assert.throws(() => normalizeSettings({ requireSeb: true }), /SEB Config Key/);
  const settings = normalizeSettings({ requireSeb: true, sebConfigKey: 'private-config-key' });
  assert.equal(settings.requireSeb, true);
  assert.equal(settings.sebConfigKey, 'private-config-key');
});

test('verifies the classic Safe Exam Browser Config Key request header', () => {
  const requestUrl = 'https://quiz.example/api/quizzes/attempts';
  const headers = {
    host: 'quiz.example',
    'X-SafeExamBrowser-ConfigKeyHash': sha256(`${requestUrl}config-secret`)
  };
  const req = {
    protocol: 'https',
    originalUrl: '/api/quizzes/attempts',
    get(name) { return headers[name.toLowerCase()] || headers[name] || ''; }
  };
  assert.equal(verifySebConfigRequest(req, { requireSeb: true, sebConfigKey: 'config-secret' }), true);
  headers['X-SafeExamBrowser-ConfigKeyHash'] = sha256('https://quiz.example/otherconfig-secret');
  assert.equal(verifySebConfigRequest(req, { requireSeb: true, sebConfigKey: 'config-secret' }), false);
});

test('verifies modern Safe Exam Browser JavaScript API headers only for the same HTTPS origin', () => {
  const pageUrl = 'https://quiz.example/dashboard.html?exam=1';
  const headers = {
    host: 'quiz.example',
    'X-SafeExamBrowser-JS-ConfigKeyHash': sha256(`${pageUrl}config-secret`),
    'X-SafeExamBrowser-Page-URL': pageUrl
  };
  const req = {
    protocol: 'https',
    originalUrl: '/api/quizzes/attempts',
    get(name) { return headers[name] || ''; }
  };
  assert.equal(verifySebConfigRequest(req, { requireSeb: true, sebConfigKey: 'config-secret' }), true);
  headers['X-SafeExamBrowser-Page-URL'] = 'https://attacker.example/dashboard.html';
  assert.equal(verifySebConfigRequest(req, { requireSeb: true, sebConfigKey: 'config-secret' }), false);
});
