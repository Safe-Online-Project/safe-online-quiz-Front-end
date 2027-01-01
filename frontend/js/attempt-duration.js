export function formatDurationSeconds(value, language = 'en') {
  if (value === null || value === undefined || value === '') return '—';
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds < 0) return '—';

  if (seconds < 60) {
    return language === 'km' ? 'តិចជាង 1 នាទី' : '<1 min';
  }

  const minutes = Math.round(seconds / 60);
  return language === 'km' ? `${minutes} នាទី` : `${minutes} min`;
}
