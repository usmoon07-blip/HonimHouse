import { useEffect, useState } from 'react';
import { Banknote, CircleCheck, CreditCard, MapPin, Minus, Phone, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Img from '../components/Img.jsx';
import PaymentPanel from '../components/PaymentPanel.jsx';
import { PageTitle } from '../components/Header.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { closeApp, getLocation, haptic, isTelegram, requestContact, tgUser } from '../lib/telegram.js';

export default function Cart() {
  const { cartItems, cartTotal, setQty, clearCart, config, me, refreshMe, setTab, toast, t, loc, money } = useStore();
  const colaPrice = config?.colaPrice || 5000;
  const cardEnabled = Boolean(config?.payment?.cardEnabled);
  const tu = tgUser();

  const [addCola, setAddCola] = useState(false);
  const [name, setName] = useState(me.user?.name || [tu?.first_name, tu?.last_name].filter(Boolean).join(' '));
  const [phone, setPhone] = useState(me.user?.phone || '');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [comment, setComment] = useState('');
  const [method, setMethod] = useState('cash');
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (me.user?.name) setName((n) => n || me.user.name);
    if (me.user?.phone) setPhone((p) => p || me.user.phone);
  }, [me.user]);

  const grandTotal = cartTotal + (addCola ? colaPrice : 0);

  const sharePhone = async () => {
    const p = await requestContact();
    if (p) setPhone(p);
  };

  const detectLocation = async () => {
    setLocating(true);
    setError('');
    try {
      setCoords(await getLocation());
      haptic.success();
    } catch {
      setError(t('locationDenied'));
    } finally {
      setLocating(false);
    }
  };

  const submit = async () => {
    setError('');
    const parts = [];
    if (address.trim()) parts.push(address.trim());
    if (coords) parts.push(`https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`);
    const location = parts.join(' | ');

    if (name.trim().length < 2) return setError(t('errName'));
    if (phone.replace(/\D/g, '').length < 9) return setError(t('errPhone'));
    if (location.length < 3) return setError(t('errLocation'));

    setSending(true);
    try {
      const order = await api.createOrder({
        items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        addCola,
        customerName: name.trim(),
        phone: phone.trim(),
        location,
        comment: comment.trim() || null,
        paymentMethod: method,
      });
      haptic.success();
      clearCart();
      setDone(order);
      refreshMe();
      if (order.paymentMethod !== 'card') setTimeout(closeApp, 1800);
    } catch (err) {
      haptic.error();
      setError(err.message);
    } finally {
      setSending(false);
    }
    return undefined;
  };

  if (done) {
    return (
      <div className="page">
        <div className="success">
          <span className="success-icon"><CircleCheck size={56} strokeWidth={1.6} /></span>
          <h2>{t('successTitle')}</h2>
          <p className="muted">{done.paymentMethod === 'card' ? t('payNow', { id: done.id }) : t('successText', { id: done.id })}</p>
        </div>
        {done.paymentMethod === 'card' && (
          <PaymentPanel order={done} onUploaded={(o) => { setDone(o); toast(t('receiptToast')); setTimeout(closeApp, 1500); }} />
        )}
        <button type="button" className="btn btn-soft btn-block" onClick={() => { setDone(null); setTab('home'); }}>
          {done.paymentMethod === 'card' && !done.receiptUrl ? t('payLater') : t('toHome')}
        </button>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="page">
        <PageTitle title={t('cartTitle')} />
        <div className="empty">
          <span className="empty-icon"><ShoppingBag size={40} /></span>
          <b>{t('cartEmpty')}</b>
          <p>{t('cartEmptySub')}</p>
          <button type="button" className="btn btn-primary" onClick={() => setTab('catalog')}>{t('toCatalog')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page cart">
      <PageTitle title={t('cartTitle')} />

      <div className="cart-list">
        {cartItems.map(({ product: p, quantity }) => (
          <div className="cart-item" key={p.id}>
            <span className="cart-thumb"><Img src={p.imageUrl} alt="" /></span>
            <div className="cart-item-info">
              <b>{loc(p, 'name')}</b>
              <span className="new-price">{money(p.newPrice * quantity)}</span>
            </div>
            <div className="qty small">
              <button type="button" onClick={() => setQty(p.id, quantity - 1)} aria-label="-">{quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQty(p.id, quantity + 1)} aria-label="+"><Plus size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      <label className="upsell">
        <span className="upsell-emoji">🥤</span>
        {/* eslint-disable-next-line react/no-danger */}
        <span className="upsell-text" dangerouslySetInnerHTML={{ __html: t('colaUpsell', { price: money(colaPrice) }) }} />
        <span className="switch">
          <input type="checkbox" checked={addCola} onChange={(e) => { haptic.select(); setAddCola(e.target.checked); }} />
          <span className="slider" />
        </span>
      </label>

      <section className="form-card">
        <h3>{t('delivery')}</h3>
        <input className="input" placeholder={t('name')} value={name} onChange={(e) => setName(e.target.value)} />
        <div className="input-row">
          <input className="input" type="tel" placeholder={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} />
          {isTelegram && <button type="button" className="btn btn-soft" onClick={sharePhone}><Phone size={16} /> {t('sharePhone')}</button>}
        </div>
        <textarea className="input" rows={2} placeholder={t('address')} value={address} onChange={(e) => setAddress(e.target.value)} />
        <button type="button" className={`btn btn-outline btn-block ${coords ? 'ok' : ''}`} onClick={detectLocation} disabled={locating}>
          <MapPin size={16} /> {locating ? t('locating') : coords ? t('locationOk') : t('myLocation')}
        </button>
        <input className="input" placeholder={t('comment')} value={comment} onChange={(e) => setComment(e.target.value)} />
      </section>

      {cardEnabled && (
        <section className="form-card">
          <h3>{t('payMethod')}</h3>
          <div className="pay-methods">
            <button type="button" className={method === 'cash' ? 'on' : ''} onClick={() => setMethod('cash')}>
              <Banknote size={22} /><b>{t('cash')}</b><small>{t('cashSub')}</small>
            </button>
            <button type="button" className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>
              <CreditCard size={22} /><b>{t('card')}</b><small>{t('cardSub')}</small>
            </button>
          </div>
        </section>
      )}

      <section className="summary">
        <div className="row"><span>{t('items')}</span><b>{money(cartTotal)}</b></div>
        {addCola && <div className="row"><span>{t('cola')}</span><b>{money(colaPrice)}</b></div>}
        <div className="row"><span>{t('deliveryFee')}</span><b className="green">{t('free')}</b></div>
        <div className="row total"><span>{t('total')}</span><b>{money(grandTotal)}</b></div>
      </section>

      {!isTelegram && <p className="warn">{t('openInTg')}</p>}
      {error && <div className="form-error">{error}</div>}

      <div className="sticky-cta">
        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={submit} disabled={sending}>
          {sending ? t('sending') : t('confirm', { price: money(grandTotal) })}
        </button>
      </div>
    </div>
  );
}
