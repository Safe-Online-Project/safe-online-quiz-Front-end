import '../api.js';

const setPasswordForm = document.getElementById('setPasswordForm');
const newPasswordInput = document.getElementById('newPassword');
const confirmNewPasswordInput = document.getElementById('confirmNewPassword');
const newPasswordError = document.getElementById('newPasswordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const updatePasswordButton = document.getElementById('updatePasswordButton');
const setPasswordFeedback = document.getElementById('setPasswordFeedback');

// Keep the footer year current.
document.getElementById('setPasswordYear').textContent = new Date().getFullYear();

// The reset token is supplied by the backend in the emailed reset URL, e.g.
// set-new-password.html?token=ONE_TIME_RESET_TOKEN
const resetToken = new URLSearchParams(window.location.search).get('token');
const setupToken = new URLSearchParams(window.location.search).get('setup');
let setupAccount = null;
const activeToken = setupToken || resetToken;
const tokenCheckPath = setupToken ? '/api/auth/setup-invitation/' : '/api/auth/password-reset/';

if (activeToken) {
  updatePasswordButton.disabled = true;
  setPasswordForm.querySelectorAll('input').forEach((input) => { input.disabled = true; });
  if (activeToken.length > 200) {
    showError('This password link is invalid or expired. Ask your administrator for a new link.');
  } else {
    window.SafeQuizApi.get(`${tokenCheckPath}${encodeURIComponent(activeToken)}`)
      .then(({ user }) => {
        setupAccount = user;
        document.querySelector('.set-password-description').textContent =
          `Create a password for ${user.name} (${user.email}). The link can only be used once.`;
        setPasswordForm.querySelectorAll('input').forEach((input) => { input.disabled = false; });
        updatePasswordButton.disabled = false;
      })
      .catch((error) => showError(error.message || 'Could not verify this password link.'));
  }
}

function showError(message) {
  setPasswordFeedback.textContent = message;
  setPasswordFeedback.className = 'form-feedback set-password-feedback error';
}

function setFormBusy(isBusy) {
  updatePasswordButton.disabled = isBusy;
  updatePasswordButton.classList.toggle('is-loading', isBusy);
}

function setFieldError(input, errorElement, message) {
  errorElement.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  input.classList.toggle('has-error', Boolean(message));
}

function clearFeedback() {
  setPasswordFeedback.textContent = '';
  setPasswordFeedback.className = 'form-feedback set-password-feedback';
}

function updatePasswordRules() {
  const value = newPasswordInput.value;
  const rules = {
    lengthRule: value.length >= 8,
    letterRule: /[A-Za-z]/.test(value),
    numberRule: /\d/.test(value)
  };

  Object.entries(rules).forEach(([id, isMet]) => {
    document.getElementById(id).classList.toggle('is-met', isMet);
  });
  return Object.values(rules).every(Boolean);
}

// Show / hide each password field independently.
document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const shouldShow = input.type === 'password';
    input.type = shouldShow ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(shouldShow));
    button.setAttribute('aria-label', shouldShow ? 'Hide password' : 'Show password');
  });
});

newPasswordInput.addEventListener('input', () => {
  setFieldError(newPasswordInput, newPasswordError, '');
  updatePasswordRules();
  clearFeedback();
  if (confirmNewPasswordInput.value) {
    setFieldError(
      confirmNewPasswordInput,
      confirmPasswordError,
      confirmNewPasswordInput.value === newPasswordInput.value ? '' : 'Passwords do not match.'
    );
  }
});

confirmNewPasswordInput.addEventListener('input', () => {
  setFieldError(
    confirmNewPasswordInput,
    confirmPasswordError,
    confirmNewPasswordInput.value === newPasswordInput.value ? '' : 'Passwords do not match.'
  );
  clearFeedback();
});

setPasswordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (activeToken && !setupAccount) return;
  clearFeedback();
  setFieldError(newPasswordInput, newPasswordError, '');
  setFieldError(confirmNewPasswordInput, confirmPasswordError, '');

  const password = newPasswordInput.value;
  const confirmation = confirmNewPasswordInput.value;
  const passwordIsStrongEnough = updatePasswordRules();

  if (!password) {
    setFieldError(newPasswordInput, newPasswordError, 'Please enter your new password.');
    newPasswordInput.focus();
    return;
  }

  if (!passwordIsStrongEnough) {
    setFieldError(newPasswordInput, newPasswordError, 'Please meet all password requirements.');
    newPasswordInput.focus();
    return;
  }

  if (!confirmation) {
    setFieldError(confirmNewPasswordInput, confirmPasswordError, 'Please confirm your new password.');
    confirmNewPasswordInput.focus();
    return;
  }

  if (password !== confirmation) {
    setFieldError(confirmNewPasswordInput, confirmPasswordError, 'Passwords do not match.');
    confirmNewPasswordInput.focus();
    return;
  }

  if (activeToken) {
    setFormBusy(true);
    try {
      await window.SafeQuizApi.post(
        setupToken ? '/api/auth/setup-password' : '/api/auth/reset-password',
        { token: activeToken, password }
      );
      setPasswordFeedback.textContent = 'Password updated. You can now sign in.';
      setPasswordFeedback.classList.add('success');
      window.setTimeout(() => {
        const loginUrl = new URL('login.html', window.location.href);
        loginUrl.searchParams.set('email', setupAccount.email);
        window.location.assign(loginUrl.href);
      }, 800);
    } catch (error) {
      setFormBusy(false);
      showError(error.message || 'Could not save this password.');
    }
    return;
  }

  showError('Open the one-time password link sent by email to continue.');
});
