const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const recoveryEmailInput = document.getElementById('recoveryEmail');
const recoveryEmailError = document.getElementById('recoveryEmailError');
const sendResetLinkButton = document.getElementById('sendResetLink');
const forgotFeedback = document.getElementById('forgotFeedback');

// Show the current year and carry over an email entered on the sign-in page.
document.getElementById('forgotYear').textContent = new Date().getFullYear();
const savedRecoveryEmail = sessionStorage.getItem('safeQuizRecoveryEmail');
if (savedRecoveryEmail) {
  recoveryEmailInput.value = savedRecoveryEmail;
  sessionStorage.removeItem('safeQuizRecoveryEmail');
}

function showEmailError(message) {
  recoveryEmailError.textContent = message;
  recoveryEmailInput.setAttribute('aria-invalid', message ? 'true' : 'false');
  recoveryEmailInput.classList.toggle('has-error', Boolean(message));
}

recoveryEmailInput.addEventListener('input', () => {
  showEmailError('');
  forgotFeedback.textContent = '';
  forgotFeedback.className = 'form-feedback forgot-feedback';
});

forgotPasswordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showEmailError('');
  forgotFeedback.textContent = '';
  forgotFeedback.className = 'form-feedback forgot-feedback';

  const email = recoveryEmailInput.value.trim();
  if (!email) {
    showEmailError('Please enter your institutional email address.');
    recoveryEmailInput.focus();
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showEmailError('Please enter a valid email address.');
    recoveryEmailInput.focus();
    return;
  }

  sendResetLinkButton.disabled = true;
  sendResetLinkButton.classList.add('is-loading');
  try {
    await window.SafeQuizApi.post('/api/auth/forgot-password', { email });
    forgotFeedback.textContent = 'If an active account uses that email, a password reset link will be sent.';
    forgotFeedback.classList.add('success');
  } catch (error) {
    sendResetLinkButton.disabled = false;
    sendResetLinkButton.classList.remove('is-loading');
    forgotFeedback.textContent = error.message || 'Could not request a password reset.';
    forgotFeedback.classList.add('error');
  }
});
