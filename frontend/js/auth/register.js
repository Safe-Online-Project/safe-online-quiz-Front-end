import '../api.js';

const registerForm = document.getElementById('registerForm');
const fullNameInput = document.getElementById('fullName');
const invitationCodeInput = document.getElementById('invitationCode');
const emailInput = document.getElementById('institutionalEmail');
const passwordInput = document.getElementById('registerPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const submitButton = document.getElementById('createAccountSubmit');
const feedback = document.getElementById('registerFeedback');
const registerThemeToggle = document.getElementById('registerThemeToggle');
const registerThemeToggleIcon = document.getElementById('registerThemeToggleIcon');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyRegisterTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  registerThemeToggle?.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  if (registerThemeToggleIcon) registerThemeToggleIcon.textContent = isDark ? '☀' : '☾';
  themeMeta?.setAttribute('content', isDark ? '#0d1513' : '#f5f8f6');
}

applyRegisterTheme(document.documentElement.dataset.theme || 'dark');
registerThemeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('safe-online-theme', nextTheme);
  applyRegisterTheme(nextTheme);
});
window.addEventListener('storage', (event) => {
  if (event.key === 'safe-online-theme') applyRegisterTheme(event.newValue === 'dark' ? 'dark' : 'light');
});

// Keep the footer year current.
document.getElementById('registerYear').textContent = new Date().getFullYear();

function setError(input, errorId, message) {
  document.getElementById(errorId).textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  input.closest('.input-wrap').classList.toggle('has-error', Boolean(message));
}

function clearErrors() {
  setError(fullNameInput, 'fullNameError', '');
  setError(invitationCodeInput, 'invitationCodeError', '');
  setError(emailInput, 'institutionalEmailError', '');
  setError(passwordInput, 'registerPasswordError', '');
  setError(confirmPasswordInput, 'confirmPasswordError', '');
}

function setupPasswordToggle(input, button) {
  button.addEventListener('click', () => {
    const shouldShow = input.type === 'password';
    input.type = shouldShow ? 'text' : 'password';
    button.setAttribute('aria-label', shouldShow ? 'Hide password' : 'Show password');
    button.setAttribute('title', shouldShow ? 'Hide password' : 'Show password');
  });
}

setupPasswordToggle(passwordInput, document.getElementById('toggleRegisterPassword'));
setupPasswordToggle(confirmPasswordInput, document.getElementById('toggleConfirmPassword'));

[fullNameInput, invitationCodeInput, emailInput, passwordInput, confirmPasswordInput].forEach((input) => {
  input.addEventListener('input', () => {
    input.setAttribute('aria-invalid', 'false');
    input.closest('.input-wrap').classList.remove('has-error');
    const error = document.getElementById(`${input.id}Error`);
    if (error) error.textContent = '';
    feedback.textContent = '';
    feedback.className = 'form-feedback register-feedback';
  });
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();
  feedback.textContent = '';
  feedback.className = 'form-feedback register-feedback';

  const fullName = fullNameInput.value.trim();
  const invitationCode = invitationCodeInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  let isValid = true;

  if (!fullName) {
    setError(fullNameInput, 'fullNameError', 'Please enter your full name.');
    isValid = false;
  }

  if (!invitationCode) {
    setError(invitationCodeInput, 'invitationCodeError', 'Please enter your class invitation code.');
    isValid = false;
  }

  if (!email) {
    setError(emailInput, 'institutionalEmailError', 'Please enter your institutional email.');
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError(emailInput, 'institutionalEmailError', 'Please enter a valid email address.');
    isValid = false;
  }

  if (!password) {
    setError(passwordInput, 'registerPasswordError', 'Please create a password.');
    isValid = false;
  } else if (password.length < 8) {
    setError(passwordInput, 'registerPasswordError', 'Your password must be at least 8 characters.');
    isValid = false;
  }

  if (!confirmPassword) {
    setError(confirmPasswordInput, 'confirmPasswordError', 'Please confirm your password.');
    isValid = false;
  } else if (password !== confirmPassword) {
    setError(confirmPasswordInput, 'confirmPasswordError', 'Your passwords do not match.');
    isValid = false;
  }

  if (!isValid) {
    const firstInvalid = registerForm.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.classList.add('is-loading');
  try {
    await window.SafeQuizApi.post('/api/auth/register', {
      name: fullName,
      email,
      invitationCode,
      password
    });
    feedback.textContent = 'Your account is ready. Opening your student dashboard...';
    feedback.classList.add('success');
    window.setTimeout(() => window.location.assign('../dashboard.html'), 500);
  } catch (error) {
    submitButton.disabled = false;
    submitButton.classList.remove('is-loading');
    feedback.textContent = error.message || 'Could not create your account.';
    feedback.classList.add('error');
  }
});
