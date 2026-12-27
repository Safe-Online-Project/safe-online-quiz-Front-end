// Safe Online Quiz landing page interactions
const menuToggle = document.querySelector('#menuToggle');
const mainNav = document.querySelector('#mainNav');

// Mobile navigation
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

mainNav.querySelectorAll('[data-nav-target]').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.getElementById(button.dataset.navTarget);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  });
});

// Theme switcher
const themeToggle = document.querySelector('#themeToggle');
const themeToggleIcon = themeToggle?.querySelector('.theme-toggle-icon');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeToggle.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  }
  if (themeToggleIcon) themeToggleIcon.textContent = isDark ? '☀' : '☾';
  if (themeMeta) themeMeta.setAttribute('content', isDark ? '#0d1513' : '#f5f8f6');
}

applyTheme(document.documentElement.dataset.theme || 'dark');
themeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('safe-online-theme', nextTheme);
  applyTheme(nextTheme);
});
window.addEventListener('storage', (event) => {
  if (event.key === 'safe-online-theme') applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
});

// FAQ accordion: keep one answer open at a time.
document.querySelectorAll('.faq-question').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const willOpen = button.getAttribute('aria-expanded') !== 'true';

    document.querySelectorAll('.faq-item').forEach((faqItem) => {
      faqItem.classList.remove('is-open');
      faqItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      faqItem.querySelector('.faq-answer').hidden = true;
    });

    if (willOpen) {
      item.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      answer.hidden = false;
    }
  });
});

document.querySelector('#currentYear').textContent = new Date().getFullYear();
