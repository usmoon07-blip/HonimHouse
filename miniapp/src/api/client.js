import { tg } from '../telegram.js';

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      'x-telegram-init-data': tg?.initData || '',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');
  return data;
}

export const api = {
  getProducts: () => request('/products'),
  getMe: () => request('/me'),
  getMyOrders: () => request('/orders/my'),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
};
