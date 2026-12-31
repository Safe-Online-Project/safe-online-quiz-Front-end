const savedTheme = localStorage.getItem('safe-online-theme');
document.documentElement.dataset.theme = savedTheme || 'dark';
