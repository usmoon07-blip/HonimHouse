import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { formatSum, getTelegramUser, haptic, tg } from '../telegram.js';

const formatDate = (d) =>
  new Date(d).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Profile({ products, goTo }) {
  const tgUser = getTelegramUser();
  const { replace } = useCart();
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tg?.initData) {
      setLoading(false);
      return;
    }
    Promise.all([api.getMe(), api.getMyOrders()])
      .then(([u, o]) => {
        setMe(u);
        setOrders(o);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const reorder = (order) => {
    const items = order.items
      .filter((i) => i.productId)
      .map((i) => {
        const p = products.find((x) => x.id === i.productId);
        return p ? { productId: p.id, name: p.name, price: p.newPrice, imageUrl: p.imageUrl, quantity: i.quantity } : null;
      })
      .filter(Boolean);
    if (items.length === 0) return;
    haptic('medium');
    replace(items);
    goTo('cart');
  };

  const name = me?.name || [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(' ') || 'Mehmon';

  return (
    <div>
      <h1 className="page-title">Profil</h1>

      <div className="profile-card">
        <div className="avatar lg">
          {tgUser?.photo_url ? <img src={tgUser.photo_url} alt="" /> : name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2>{name}</h2>
          <p className="muted small">{me?.phone || (tgUser?.username ? `@${tgUser.username}` : 'Telefon kiritilmagan')}</p>
        </div>
      </div>

      <h3 className="section-title">📜 Mening buyurtmalarim</h3>

      {loading && <div className="order-card skeleton" />}
      {error && <p className="error">{error}</p>}
      {!loading && !tg?.initData && <p className="warn">Buyurtmalar tarixini ko'rish uchun ilovani Telegram ichida oching.</p>}

      {!loading && tg?.initData && orders.length === 0 && (
        <div className="empty">
          <div className="empty-emoji">📦</div>
          <p>Hali buyurtma bermagansiz</p>
          <button className="btn btn-primary" onClick={() => goTo('catalog')}>
            Birinchi buyurtma
          </button>
        </div>
      )}

      {orders.map((o) => (
        <div className="order-card" key={o.id}>
          <div className="order-head">
            <div>
              <b>Buyurtma #{o.id}</b>
              <p className="muted small">{formatDate(o.createdAt)}</p>
            </div>
            <span className={o.status === 'YETKAZILDI' ? 'status done' : 'status pending'}>
              {o.status === 'YETKAZILDI' ? 'Yetkazildi' : 'Kutilmoqda'}
            </span>
          </div>
          <ul className="order-items">
            {o.items.map((i, idx) => (
              <li key={idx}>
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span>{formatSum(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="order-foot">
            <b>{formatSum(o.total)}</b>
            <button className="btn btn-outline btn-sm" onClick={() => reorder(o)}>
              🔁 Yana shundan buyurtma qilish
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
