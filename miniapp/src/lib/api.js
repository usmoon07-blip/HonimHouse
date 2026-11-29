import { tg } from './telegram.js';
import { translate } from './i18n.js';

let LANG = 'uz';
export function setApiLang(lang) {
  LANG = lang;
}

const API_URL = '/api';

/** Bazadagi rasm (/uploads/...) yoki tashqi manzil */
export const mediaUrl = (src) => src;

const baseHeaders = () => ({
  'X-Telegram-Init-Data': tg?.initData || '',
  'X-Lang': LANG,
  'ngrok-skip-browser-warning': 'true',
});

async function parse(res) {
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* bo'sh javob */
  }
  if (!res.ok) {
    const err = new Error(data?.message || translate(LANG, 'serverError'));
    err.field = data?.field;
    throw err;
  }
  return data;
}

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...baseHeaders() },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(translate(LANG, 'noInternet'));
  }
  return parse(res);
}

/** Rasmni yuklashdan oldin kichraytiradi (telefon suratlari 5–10 MB bo'ladi) */
async function compressImage(file, maxSide = 1600, quality = 0.85) {
  try {
    if (file.type && !/^image\/(jpeg|png|webp)/.test(file.type)) return file;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
    return blob && blob.size < file.size ? new File([blob], 'chek.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

async function upload(path, file) {
  const form = new FormData();
  form.append('file', await compressImage(file));
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method: 'POST', headers: baseHeaders(), body: form });
  } catch {
    throw new Error(translate(LANG, 'noInternet'));
  }
  return parse(res);
}

export const api = {
  config: () => request('/config'),
  catalog: () => request('/catalog'),
  me: () => request('/me'),
  setLanguage: (language) => request('/me/language', { method: 'PUT', body: { language } }),
  myOrders: () => request('/orders'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  uploadReceipt: (orderId, file) => upload(`/orders/${orderId}/receipt`, file),
  productReviews: (id) => request(`/products/${id}/reviews`),
  addReview: (payload) => request('/reviews', { method: 'POST', body: payload }),
};
