const CUR = { uz: "so'm", ru: 'сум', en: 'UZS' };

export function money(n, lang = 'uz') {
  const s = Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${s} ${CUR[lang] || CUR.uz}`;
}

const LOCALES = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };

export function dateTime(d, lang = 'uz') {
  try {
    return new Date(d).toLocaleString(LOCALES[lang] || 'ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'H';
}
