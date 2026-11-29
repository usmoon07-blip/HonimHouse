/* Menyu variantlari va yetkazish vaqti (Toshkent vaqti, UTC+5) */
export const VARIANT_IDS = ['piece', 'box', 'tray'];

export function variantPrice(p, v) {
  if (!p) return null;
  if (v === 'piece') return p.newPrice;
  if (v === 'box') return p.boxPrice;
  if (v === 'tray') return p.trayPrice;
  return null;
}

export function variantsOf(p) {
  return VARIANT_IDS
    .map((id) => ({ id, price: variantPrice(p, id), pieces: id === 'piece' ? 1 : p.portionSize }))
    .filter((v) => v.price);
}

export function defaultVariant(p) {
  const list = variantsOf(p);
  return (list.find((v) => v.id === 'box') || list[0] || { id: 'piece' }).id;
}

const TZ = 'Asia/Tashkent';
const pad = (n) => String(n).padStart(2, '0');
const toMin = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** Toshkentdagi bugungi sana (YYYY-MM-DD) + n kun */
function tashkentDate(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Yetkazish uchun bo'sh vaqtlar: 3 kun, 30 daqiqalik qadam, kamida leadHours soat keyin */
export function deliveryDays({ workStart = '09:00', workEnd = '21:00', leadHours = 2 } = {}) {
  const minTs = Date.now() + leadHours * 3600000;
  const days = [];
  for (let i = 0; i < 3; i += 1) {
    const date = tashkentDate(i);
    const slots = [];
    for (let m = toMin(workStart); m <= toMin(workEnd); m += 30) {
      const iso = `${date}T${pad(Math.floor(m / 60))}:${pad(m % 60)}:00+05:00`;
      if (new Date(iso).getTime() >= minTs) slots.push({ iso, label: `${pad(Math.floor(m / 60))}:${pad(m % 60)}` });
    }
    days.push({ index: i, date, slots });
  }
  return days.filter((d) => d.slots.length);
}

export function formatDelivery(iso, lang = 'uz') {
  if (!iso) return '';
  const locale = { uz: 'ru-RU', ru: 'ru-RU', en: 'en-GB' }[lang] || 'ru-RU';
  return new Date(iso).toLocaleString(locale, { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}
