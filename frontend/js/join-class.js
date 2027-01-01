import './api.js';

(() => {
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const title = document.getElementById('joinTitle');
  const message = document.getElementById('joinMessage');
  const details = document.getElementById('joinDetails');
  const existingSection = document.getElementById('existingAccount');
  const newSection = document.getElementById('newAccount');
  const acceptButton = document.getElementById('acceptInviteButton');
  const loginLink = document.getElementById('inviteLoginLink');
  const registerLoginLink = document.getElementById('newAccountLoginLink');
  let invitation = null;

  function showError(text) {
    title.textContent = 'Invitation unavailable';
    message.textContent = text;
    message.classList.add('join-error');
    details.classList.add('join-hidden');
    existingSection.classList.add('join-hidden');
    newSection.classList.add('join-hidden');
  }

  function safeLoginUrl(email) {
    const next = `/join-class.html?token=${encodeURIComponent(token)}`;
    return `/auth/login.html?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`;
  }

  function renderDetails() {
    details.innerHTML = `<div><span>School</span><strong>${escapeHtml(invitation.schoolName)}</strong></div><div><span>Class</span><strong>${escapeHtml(invitation.className)}</strong></div><div><span>Subject</span><strong>${escapeHtml(invitation.subject)}</strong></div><div><span>Invited email</span><strong>${escapeHtml(invitation.email)}</strong></div>`;
    details.classList.remove('join-hidden');
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  async function acceptInvitation() {
    acceptButton.disabled = true;
    acceptButton.textContent = 'Joining...';
    try {
      await window.SafeQuizApi.post(`/api/classes/invitations/${encodeURIComponent(token)}/accept`, {});
      title.textContent = 'You joined the class';
      message.textContent = 'Your class has been added to your student account. Opening your dashboard...';
      message.classList.add('join-success');
      existingSection.classList.add('join-hidden');
      window.setTimeout(() => window.location.assign('/dashboard.html'), 650);
    } catch (error) {
      acceptButton.disabled = false;
      acceptButton.textContent = 'Join this class';
      message.textContent = error.message || 'Could not join this class.';
      message.classList.add('join-error');
    }
  }

  document.getElementById('switchAccountButton').addEventListener('click', async () => {
    try {
      await window.SafeQuizApi.post('/api/auth/logout', {});
      window.location.reload();
    } catch (error) {
      showError('Please sign out of the current account, then open this invitation link again.');
    }
  });
  acceptButton.addEventListener('click', acceptInvitation);

  document.getElementById('joinRegisterForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.getElementById('studentName').value.trim();
    const password = document.getElementById('studentPassword').value;
    const confirmPassword = document.getElementById('studentPasswordConfirm').value;
    const feedback = document.getElementById('joinFeedback');
    feedback.textContent = '';
    feedback.className = 'form-feedback register-feedback';
    if (!name) return document.getElementById('studentNameError').textContent = 'Please enter your full name.';
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return document.getElementById('studentPasswordError').textContent = 'Use at least 8 characters, including a letter and a number.';
    if (password !== confirmPassword) return document.getElementById('studentPasswordConfirmError').textContent = 'The passwords do not match.';
    const submit = document.getElementById('joinRegisterSubmit');
    submit.disabled = true;
    submit.textContent = 'Creating account...';
    try {
      await window.SafeQuizApi.post('/api/auth/register-class-invitation', { token, name, password });
      title.textContent = 'Your account is ready';
      message.textContent = 'You have joined the class. Opening your student dashboard...';
      message.classList.add('join-success');
      newSection.classList.add('join-hidden');
      window.setTimeout(() => window.location.assign('/dashboard.html'), 650);
    } catch (error) {
      feedback.textContent = error.message || 'Could not create your account.';
      feedback.classList.add('error');
      submit.disabled = false;
      submit.textContent = 'Create account and join class';
      if (/already exists/i.test(error.message || '')) {
        loginLink.classList.remove('join-hidden');
      }
    }
  });

  async function init() {
    if (!token || token.length > 200) return showError('The invitation link is missing or invalid. Ask your teacher to send a new invitation.');
    try {
      const result = await window.SafeQuizApi.get(`/api/classes/invitations/${encodeURIComponent(token)}`);
      invitation = result.invitation;
      title.textContent = 'You are invited!';
      message.textContent = 'Your teacher invited you to join this class.';
      renderDetails();
      const url = safeLoginUrl(invitation.email);
      loginLink.href = url;
      registerLoginLink.href = url;
      try {
        const { user } = await window.SafeQuizApi.get('/api/auth/me');
        existingSection.classList.remove('join-hidden');
        if (String(user.email).toLowerCase() !== invitation.email.toLowerCase()) {
          message.textContent = `This invitation was sent to ${invitation.email}. You are signed in as ${user.email}.`;
          message.classList.add('join-error');
          document.getElementById('existingAccountMessage').textContent = 'Sign out and open this link using the invited email address.';
          acceptButton.classList.add('join-hidden');
          loginLink.classList.add('join-hidden');
        } else if (user.role !== 'student') {
          document.getElementById('existingAccountMessage').textContent = 'This invitation is for a student account. Please use a student account.';
          acceptButton.classList.add('join-hidden');
        } else {
          document.getElementById('existingAccountMessage').textContent = `Signed in as ${user.email}. Click below to join the class.`;
        }
      } catch (error) {
        if (error.status === 401) {
          newSection.classList.remove('join-hidden');
          loginLink.classList.remove('join-hidden');
        } else {
          message.textContent = 'Could not verify your sign-in status. Refresh this page to try again.';
          message.classList.add('join-error');
        }
      }
    } catch (error) {
      showError(error.message || 'This invitation may have expired or already been used. Ask your teacher for a new link.');
    }
  }

  init();
})();
