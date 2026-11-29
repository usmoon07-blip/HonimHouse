import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../api/client.js';
import { closeApp, formatSum, getTelegramUser, haptic, tg } from '../telegram.js';

const COLA_PRICE = 5000;

function getLocation() {
  return new Promise((resolve, reject) => {
    const lm = tg?.LocationManager;
    const fromBrowser = () => {
      if (!navigator.geolocation) return reject(new Error('Lokatsiya qo\'llab-quvvatlanmaydi'));
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
        () => reject(new Error('Lokatsiyaga ruxsat berilmadi')),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };
    if (lm && tg.isVersionAtLeast?.('8.0')) {
      lm.init(() => {
        if (!lm.isLocationAvailable) return fromBrowser();
        lm.getLocation((loc) => (loc ? resolve(loc) : fromBrowser()));
      });
    } else {
      fromBrowser();
    }
  });
}

export default function Cart({ goTo }) {
  const { items, setQty, total, clear } = useCart();
  const tgUser = getTelegramUser();
  const [addCola, setAddCola] = useState(false);
  const [name, setName] = useState(tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') : '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [comment, setComment] = useState('');
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (!tg?.initData) return;
    api
      .getMe()
      .then((me) => {
        if (me.phone) setPhone(me.phone);
        if (me.name) setName(me.name);
      })
      .catch(() => {});
  }, []);

  const grandTotal = total + (addCola ? COLA_PRICE : 0);

  const detectLocation = async () => {
    setLocating(true);
    setError('');
    try {
      const loc = await getLocation();
      setCoords(loc);
    } catch (e) {
      setError(e.message);
    } finally {
      setLocating(false);
    }
  };

  const submit = async () => {
    setError('');
    const locationParts = [];
    if (address.trim()) locationParts.push(address.trim());
    if (coords) {
      locationParts.push(
        `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`
      );
    }
    const location = locationParts.join(' | ');

    if (!name.trim()) return setError('Ismingizni kiriting');
    if (phone.replace(/\D/g, '').length < 9) return setError('Telefon raqamini kiriting');
    if (location.length < 3) return setError('Manzilni kiriting yoki lokatsiyani yuboring');

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        addCola,
        name,
        phone,
        location,
        comment,
      });
      haptic('heavy');
      tg?.HapticFeedback?.notificationOccurred('success');
      clear();
      setDone(order);
      setTimeout(closeApp, 1800);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="success">
        <div className="success-icon">✅</div>
        <h2>Buyurtma qabul qilindi!</h2>
        <p className="muted">Buyurtma #{done.id}. Kuryerimiz tez orada bog'lanadi 🍕</p>
        <button className="btn btn-primary btn-lg" onClick={() => { setDone(null); goTo('home'); }}>
          Bosh sahifaga
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <h1 className="page-title">Savatcha</h1>
        <div className="empty">
          <div className="empty-emoji">🛒</div>
          <p>Savatchangiz hozircha bo'sh</p>
          <button className="btn btn-primary" onClick={() => goTo('catalog')}>
            Katalogga o'tish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1 className="page-title">Savatcha</h1>

      <div className="cart-list">
        {items.map((i) => (
          <div className="cart-item" key={i.productId}>
            <img src={i.imageUrl} alt={i.name} />
            <div className="cart-item-info">
              <h4>{i.name}</h4>
              <span className="new-price">{formatSum(i.price * i.quantity)}</span>
            </div>
            <div className="qty small">
              <button onClick={() => setQty(i.productId, i.quantity - 1)}>−</button>
              <span>{i.quantity}</span>
              <button onClick={() => setQty(i.productId, i.quantity + 1)}>+</button>
            </div>
          </div>
        ))}
      </div>

      <label className="upsell">
        <span className="upsell-emoji">🥤</span>
        <span className="upsell-text">
          Bunga qo'shimcha ravishda <b>Kola</b>ni atigi <b>5,000 so'm</b>ga qo'shasizmi?
        </span>
        <span className="switch">
          <input type="checkbox" checked={addCola} onChange={(e) => setAddCola(e.target.checked)} />
          <span className="slider" />
        </span>
      </label>

      <div className="form">
        <h3>Yetkazib berish</h3>
        <input className="input" placeholder="Ismingiz" value={name} onChange={(e) => setName(e.target.value)} />
        <input
          className="input"
          placeholder="Telefon: +998 90 123 45 67"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <textarea
          className="input"
          rows={2}
          placeholder="Manzil: ko'cha, uy, xonadon"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button className={coords ? 'btn btn-outline success-outline' : 'btn btn-outline'} onClick={detectLocation} disabled={locating}>
          {locating ? 'Aniqlanmoqda...' : coords ? '📍 Lokatsiya olindi ✓' : '📍 Joriy lokatsiyamni yuborish'}
        </button>
        <input className="input" placeholder="Izoh (ixtiyoriy)" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>

      <div className="summary">
        <div className="row">
          <span className="muted">Mahsulotlar</span>
          <span>{formatSum(total)}</span>
        </div>
        {addCola && (
          <div className="row">
            <span className="muted">Kola</span>
            <span>{formatSum(COLA_PRICE)}</span>
          </div>
        )}
        <div className="row">
          <span className="muted">Yetkazib berish</span>
          <span className="green">Bepul</span>
        </div>
        <div className="row total">
          <span>Jami</span>
          <span>{formatSum(grandTotal)}</span>
        </div>
      </div>

      {!tg?.initData && <p className="warn">⚠️ Buyurtma berish uchun ilovani Telegram ichida oching.</p>}
      {error && <p className="error">{error}</p>}

      <div className="sticky-cta">
        <button className="btn btn-primary btn-lg" onClick={submit} disabled={submitting}>
          {submitting ? 'Yuborilmoqda...' : `Buyurtmani tasdiqlash — ${formatSum(grandTotal)}`}
        </button>
      </div>
    </div>
  );
}
