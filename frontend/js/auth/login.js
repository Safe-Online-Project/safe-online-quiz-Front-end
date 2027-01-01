import '../api.js';

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberMe = document.getElementById('rememberMe');
const togglePassword = document.getElementById('togglePassword');
const signInButton = document.getElementById('signInButton');
const formFeedback = document.getElementById('formFeedback');

// Keep login theme in sync with the landing page.
const themeToggle = document.getElementById('themeToggle');
const themeToggleIcon = document.getElementById('themeToggleIcon');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyLoginTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  if (themeToggle) themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  if (themeToggleIcon) themeToggleIcon.textContent = isDark ? '☀' : '☾';
  if (themeMeta) themeMeta.setAttribute('content', isDark ? '#0d1513' : '#f5f8f6');
}

applyLoginTheme(document.documentElement.dataset.theme || 'dark');
themeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('safe-online-theme', nextTheme);
  applyLoginTheme(nextTheme);
});
window.addEventListener('storage', (event) => {
  if (event.key === 'safe-online-theme') applyLoginTheme(event.newValue === 'dark' ? 'dark' : 'light');
});

// Restore only the email address when the user previously selected "Remember me".
// Never store the user's password in browser storage.
const rememberedEmail = localStorage.getItem('safeQuizRememberedEmail');
if (rememberedEmail) {
  emailInput.value = rememberedEmail;
  rememberMe.checked = true;
}
const invitedEmail = new URLSearchParams(window.location.search).get('email');
if (invitedEmail) emailInput.value = invitedEmail;

document.getElementById('currentYear').textContent = new Date().getFullYear();

// Show or hide the password.
togglePassword.addEventListener('click', () => {
  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';
  togglePassword.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
  togglePassword.setAttribute('title', showPassword ? 'Hide password' : 'Show password');
});

function setFieldError(input, errorElement, message) {
  errorElement.textContent = message;
  input.closest('.input-wrap').classList.toggle('has-error', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function clearFieldErrors() {
  setFieldError(emailInput, document.getElementById('emailError'), '');
  setFieldError(passwordInput, document.getElementById('passwordError'), '');
}

emailInput.addEventListener('input', () => {
  setFieldError(emailInput, document.getElementById('emailError'), '');
  formFeedback.textContent = '';
  formFeedback.className = 'form-feedback';
});

passwordInput.addEventListener('input', () => {
  setFieldError(passwordInput, document.getElementById('passwordError'), '');
  formFeedback.textContent = '';
  formFeedback.className = 'form-feedback';
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors();
  formFeedback.textContent = '';
  formFeedback.className = 'form-feedback';

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  let valid = true;

  if (!email) {
    setFieldError(emailInput, document.getElementById('emailError'), 'Please enter your email address.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(emailInput, document.getElementById('emailError'), 'Please enter a valid email address.');
    valid = false;
  }

  if (!password) {
    setFieldError(passwordInput, document.getElementById('passwordError'), 'Please enter your password.');
    valid = false;
  }

  if (!valid) return;

  if (rememberMe.checked) {
    localStorage.setItem('safeQuizRememberedEmail', email);
  } else {
    localStorage.removeItem('safeQuizRememberedEmail');
  }

  signInButton.disabled = true;
  signInButton.classList.add('is-loading');

  try {
    const result = await window.SafeQuizApi.post('/api/auth/login', { email, password });
    const destinations = {
      student: '../dashboard.html',
      teacher: '../teacher-dashboard.html',
      admin: '../admin-dashboard.html',
      platform_admin: '../platform-dashboard.html'
    };
    const role = String(result.user?.role || '').trim().toLowerCase();
    const destination = destinations[role];
    if (!destination) throw new Error('This account has an unsupported role. Contact your administrator.');
    const requestedNext = new URLSearchParams(window.location.search).get('next');
    let safeNext = destination;
    if (requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')) {
      const parsedNext = new URL(requestedNext, window.location.origin);
      if (parsedNext.origin === window.location.origin) safeNext = `${parsedNext.pathname}${parsedNext.search}${parsedNext.hash}`;
    }
    window.setTimeout(() => window.location.assign(safeNext), 450);
  } catch (error) {
    signInButton.disabled = false;
    signInButton.classList.remove('is-loading');
    formFeedback.textContent = error.message || 'Could not sign in. Check your account and try again.';
    formFeedback.classList.add('error');
  }
});

// Carry the email address to the dedicated password recovery page.
document.getElementById('forgotPasswordButton').addEventListener('click', () => {
  sessionStorage.setItem('safeQuizRecoveryEmail', emailInput.value.trim());
});

