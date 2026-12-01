const { prisma } = require('../database/connection');
const config = require('../config/default');

/** Admin Paneldan o'zgartiriladigan sozlamalar. Bazada bo'lmasa — .env dagi qiymat */
const DEFAULTS = {
  cardNumber: () => config.shop.cardNumber,
  cardHolder: () => config.shop.cardHolder,
  paymentNote: () => '',
  cardEnabled: () => 'true',
  extraEnabled: () => 'false',
  extraName: () => 'Qatiq',
  extraPrice: () => '5000',
  workStart: () => '09:00',
  workEnd: () => '21:00',
  cashEnabled: () => 'true',
  yandexToken: () => '',
  yandexTariff: () => 'express',
  kitchenAddress: () => '',
  kitchenLat: () => '',
  kitchenLng: () => '',
  kitchenPhone: () => config.shop.phone || '',
  mapsKey: () => process.env.YANDEX_MAPS_KEY || '',
};

const KEYS = Object.keys(DEFAULTS);

const Setting = {
  KEYS,

  async getAll() {
    const rows = await prisma.setting.findMany({ where: { key: { in: KEYS } } });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return Object.fromEntries(KEYS.map((k) => [k, map[k] ?? DEFAULTS[k]() ?? '']));
  },

  async setMany(values) {
    const ops = Object.entries(values)
      .filter(([k]) => KEYS.includes(k))
      .map(([key, value]) => prisma.setting.upsert({
        where: { key },
        update: { value: String(value ?? '') },
        create: { key, value: String(value ?? '') },
      }));
    await prisma.$transaction(ops);
    return Setting.getAll();
  },

  /** Savatchadagi qo'shimcha mahsulot va ish vaqti */
  async shop() {
    const s = await Setting.getAll();
    const price = parseInt(s.extraPrice, 10) || 0;
    return {
      extra: s.extraEnabled === 'true' && s.extraName && price > 0 ? { name: s.extraName, price } : null,
      workStart: s.workStart || '09:00',
      workEnd: s.workEnd || '21:00',
    };
  },

  /** Mijozga ko'rsatiladigan to'lov ma'lumotlari */
  async payment() {
    const s = await Setting.getAll();
    const cashEnabled = s.cashEnabled !== 'false';
    // Karta raqami hali kiritilmagan bo'lsa ham karta tanlovi ko'rinadi (operator rekvizitni yuboradi)
    const cardEnabled = s.cardEnabled !== 'false';
    return {
      // Kamida bitta usul doim ochiq: ikkalasi o'chirilsa — naqd
      cashEnabled: cashEnabled || !cardEnabled,
      cardEnabled,
      cardNumber: s.cardNumber,
      cardHolder: s.cardHolder,
      note: s.paymentNote,
    };
  },
};

module.exports = Setting;
