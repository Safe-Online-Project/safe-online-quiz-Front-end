// Safe Online Quiz landing page interactions
const menuToggle = document.querySelector('#menuToggle');
const mainNav = document.querySelector('#mainNav');

// Mobile navigation
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  });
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
