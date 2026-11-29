export const tg = window.Telegram?.WebApp;
export const isTelegram = Boolean(tg && tg.initData);

const BG = '#FFFDF4';
const TOP = '#142A70'; // yuqori panel rangi (Telegram tugmalari shu fonda turadi)

function safe(fn) {
  try {
    return fn();
  } catch {
    return undefined;
  }
}

export function initTelegram() {
  if (!tg) return;
  safe(() => tg.ready());
  const expand = () => safe(() => { if (!tg.isExpanded) tg.expand(); });
  expand();
  setTimeout(expand, 150);
  setTimeout(expand, 600);
  safe(() => tg.onEvent('viewportChanged', (e) => { if (e?.isStateStable) expand(); }));
  if (tg.isVersionAtLeast?.('6.1')) {
    safe(() => tg.setHeaderColor(TOP));
    safe(() => tg.setBackgroundColor(BG));
  }
  if (tg.isVersionAtLeast?.('7.10')) safe(() => tg.setBottomBarColor(BG));
  // Telefonda butun ekran: ilova soat qatorigacha egallaydi, Telegram faqat «Yopish» va «⋮» tugmalarini ko'rsatadi
  const mobile = ['android', 'ios'].includes(tg.platform);
  if (mobile && tg.isVersionAtLeast?.('8.0') && !tg.isFullscreen) safe(() => tg.requestFullscreen());
  if (tg.isVersionAtLeast?.('8.0')) safe(() => tg.lockOrientation());
  if (tg.isVersionAtLeast?.('7.7')) safe(() => tg.disableVerticalSwipes());
}

export function tgUser() {
  return tg?.initDataUnsafe?.user || null;
}

export const haptic = {
  light: () => safe(() => tg?.HapticFeedback?.impactOccurred('light')),
  medium: () => safe(() => tg?.HapticFeedback?.impactOccurred('medium')),
  success: () => safe(() => tg?.HapticFeedback?.notificationOccurred('success')),
  error: () => safe(() => tg?.HapticFeedback?.notificationOccurred('error')),
  select: () => safe(() => tg?.HapticFeedback?.selectionChanged()),
};

/** Telegram'ning "Orqaga" tugmasi */
export function setBackButton(handler) {
  const bb = tg?.BackButton;
  if (!bb || !tg.isVersionAtLeast?.('6.1')) return () => {};
  if (!handler) {
    safe(() => bb.hide());
    return () => {};
  }
  safe(() => bb.show());
  safe(() => bb.onClick(handler));
  return () => safe(() => bb.offClick(handler));
}

export function closeApp() {
  if (isTelegram) safe(() => tg.close());
}

export function openLink(url) {
  if (!url) return;
  if (isTelegram && /^https:\/\/t\.me\//.test(url) && tg.openTelegramLink) safe(() => tg.openTelegramLink(url));
  else if (isTelegram && tg.openLink) safe(() => tg.openLink(url));
  else window.open(url, '_blank', 'noopener');
}

/** Telegram'dan telefon raqamini so'raydi */
export function requestContact() {
  return new Promise((resolve) => {
    if (!isTelegram || !tg.isVersionAtLeast?.('6.9')) return resolve(null);
    safe(() => tg.requestContact((ok, event) => {
      if (!ok) return resolve(null);
      const phone = event?.responseUnsafe?.contact?.phone_number;
      resolve(phone ? (phone.startsWith('+') ? phone : `+${phone}`) : null);
    }));
    return undefined;
  });
}

/** Joriy joylashuv: avval Telegram LocationManager, bo'lmasa brauzer */
export function getLocation() {
  return new Promise((resolve, reject) => {
    const fromBrowser = () => {
      if (!navigator.geolocation) return reject(new Error('no-geo'));
      return navigator.geolocation.getCurrentPosition(
        (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
        () => reject(new Error('denied')),
        { enableHighAccuracy: true, timeout: 10000 },
      );
    };
    const lm = tg?.LocationManager;
    if (lm && tg.isVersionAtLeast?.('8.0')) {
      safe(() => lm.init(() => {
        if (!lm.isLocationAvailable) return fromBrowser();
        return lm.getLocation((loc) => (loc ? resolve(loc) : fromBrowser()));
      }));
    } else fromBrowser();
  });
}
