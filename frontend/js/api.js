(() => {
  const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
  const apiBaseUrl = window.SAFEQUIZ_API_BASE_URL || (
    localHosts.has(window.location.hostname)
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : window.location.origin
  );

  let csrfToken = null;

  async function getCsrfToken() {
    if (csrfToken) return csrfToken;
    const response = await fetch(new URL('/api/auth/csrf', apiBaseUrl), { credentials: 'include' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.csrfToken) {
      throw new Error(data.error || 'Could not start a secure session. Check that the backend is running.');
    }
    csrfToken = data.csrfToken;
    return csrfToken;
  }

  async function request(url, options = {}) {
    const method = String(options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    let body;
    if (options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(options.body);
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      headers.set('X-CSRF-Token', await getCsrfToken());
    }

    let response;
    try {
      response = await fetch(new URL(url, apiBaseUrl), { ...options, method, headers, body, credentials: 'include' });
    } catch (error) {
      throw new Error('Cannot reach the SafeQuiz backend. Start it with npm start from the backend folder.');
    }

    const data = response.status === 204 ? null : await response.json().catch(() => ({}));
    if (data && data.csrfToken) csrfToken = data.csrfToken;
    if (!response.ok) {
      if (response.status === 403 && /session expired|refresh the page/i.test(data?.error || '')) csrfToken = null;
      throw new Error(data?.error || `The server returned ${response.status}.`);
    }
    return data;
  }

  window.SafeQuizApi = Object.freeze({
    get: (url) => request(url),
    post: (url, body) => request(url, { method: 'POST', body }),
    put: (url, body) => request(url, { method: 'PUT', body }),
    patch: (url, body) => request(url, { method: 'PATCH', body }),
    delete: (url) => request(url, { method: 'DELETE' })
  });
})();
