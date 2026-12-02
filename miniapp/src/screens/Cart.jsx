import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Img from '../components/Img.jsx';
import PaymentPanel from '../components/PaymentPanel.jsx';
import MapPicker from '../components/MapPicker.jsx';
import { PageTitle } from '../components/Header.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { closeApp, getLocation, haptic, isTelegram, requestContact, tgUser } from '../lib/telegram.js';
import { deliveryDays, formatDelivery } from '../lib/menu.js';

export default function Cart() {
  const { cartItems, cartTotal, setQty, clearCart, config, me, refreshMe, setTab, toast, t, lang, loc, money } = useStore();
  const extra = config?.extra || null;
  const extraPrice = extra?.price || 0;
  const days = useMemo(() => deliveryDays(config || {}), [config]);
  const [dayIdx, setDayIdx] = useState(0);
  const [slot, setSlot] = useState('');
  const cardEnabled = Boolean(config?.payment?.cardEnabled);
  const cashEnabled = config?.payment?.cashEnabled !== false;
  const tu = tgUser();

  const [addExtra, setAddExtra] = useState(false);
  const [name, setName] = useState(me.user?.name || [tu?.first_name, tu?.last_name].filter(Boolean).join(' '));
  const [phone, setPhone] = useState(me.user?.phone || '');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [pickedLabel, setPickedLabel] = useState('');
  const [comment, setComment] = useState('');
  const [method, setMethod] = useState('cash');
  const [addr, setAddr] = useState({ entrance: '', floor: '', apartment: '', doorCode: '' });
  useEffect(() => {
    if (!cashEnabled && cardEnabled) setMethod('card');
    if (cashEnabled && !cardEnabled) setMethod('cash');
  }, [cashEnabled, cardEnabled]);
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (me.user?.name) setName((n) => n || me.user.name);
    if (me.user?.phone) setPhone((p) => p || me.user.phone);
  }, [me.user]);

  const grandTotal = cartTotal + (addExtra && extra ? extraPrice : 0);
  const day = days[Math.min(dayIdx, Math.max(days.length - 1, 0))];
  useEffect(() => {
    if (day && !day.slots.some((s) => s.iso === slot)) setSlot(day.slots[0]?.iso || '');
  }, [day, slot]);

  const sharePhone = async () => {
    const p = await requestContact();
    if (p) setPhone(p);
  };

  const detectLocation = async () => {
    setLocating(true);
    setError('');
    try {
      setCoords(await getLocation());
      setPickedLabel('');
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
    if (!slot) return setError(t('errDelivery'));

    setSending(true);
    try {
      const order = await api.createOrder({
        items: cartItems.map((i) => ({ productId: i.productId, variant: i.variant, quantity: i.quantity })),
        addExtra: Boolean(addExtra && extra),
        deliveryAt: slot,
        customerName: name.trim(),
        phone: phone.trim(),
        location,
        comment: comment.trim() || null,
        paymentMethod: method,
        entrance: addr.entrance.trim() || null,
        floor: addr.floor.trim() || null,
        apartment: addr.apartment.trim() || null,
        doorCode: addr.doorCode.trim() || null,
        latitude: coords ? Number(coords.latitude.toFixed(6)) : null,
        longitude: coords ? Number(coords.longitude.toFixed(6)) : null,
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
          <img src="/medallion.png" alt="" className="success-medallion" />
          <h2>{t('successTitle')}</h2>
          <p className="muted">{done.paymentMethod === 'card' ? t('payNow', { id: done.id }) : t('successText', { id: done.id })}</p>
        </div>
        {done.paymentMethod === 'card' && (
          <PaymentPanel order={done} onUploaded={(o) => { setDone(o); toast(t('receiptToast')); setTimeout(closeApp, 1500); }} />
        )}
        {!(done.paymentMethod === 'card' && !done.receiptUrl) && (
          <button type="button" className="btn btn-soft btn-block" onClick={() => { setDone(null); setTab('home'); }}>
            {t('toHome')}
          </button>
        )}
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="page">
        <PageTitle title={t('cartTitle')} />
        <div className="empty">
          <img src="/medallion.png" alt="" className="empty-medallion" />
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
        {cartItems.map(({ product: p, variant, quantity, price }) => (
          <div className="cart-item" key={`${p.id}:${variant}`}>
            <span className="cart-thumb"><Img src={p.imageUrl} alt="" /></span>
            <div className="cart-item-info">
              <b>{loc(p, 'name')}</b>
              <small className="variant-line">{t(`v_${variant}`)}{variant !== 'piece' ? ` · ${t('pcs', { n: p.portionSize })}` : ''}</small>
              <span className="new-price">{money(price * quantity)}</span>
            </div>
            <div className="qty small">
              <button type="button" onClick={() => setQty(p.id, variant, quantity - 1)} aria-label="-">{quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQty(p.id, variant, quantity + 1)} aria-label="+"><Plus size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {extra && (
        <label className="upsell">
          <img src="/rosette-sun.png" alt="" className="upsell-img" />
          {/* eslint-disable-next-line react/no-danger */}
          <span className="upsell-text" dangerouslySetInnerHTML={{ __html: t('extraOffer', { name: extra.name, price: money(extraPrice) }) }} />
          <span className="switch">
            <input type="checkbox" checked={addExtra} onChange={(e) => { haptic.select(); setAddExtra(e.target.checked); }} />
            <span className="slider" />
          </span>
        </label>
      )}

      <section className="form-card">
        <h3>{t('deliveryTime')}</h3>
        <p className="made-note">{t('madeToOrder')}</p>
        {days.length ? (
          <>
            <div className="day-chips">
              {days.map((d, i) => (
                <button key={d.date} type="button" className={`chip ${day?.date === d.date ? 'on' : ''}`} onClick={() => setDayIdx(i)}>
                  {t(`day${d.index}`)} <small>{d.date.slice(8, 10)}.{d.date.slice(5, 7)}</small>
                </button>
              ))}
            </div>
            <div className="slots">
              {day?.slots.map((s) => (
                <button key={s.iso} type="button" className={`slot ${slot === s.iso ? 'on' : ''}`} onClick={() => { haptic.select(); setSlot(s.iso); }}>
                  {s.label}
                </button>
              ))}
            </div>
            {slot && <p className="slot-picked">{t('deliveryTime')}: <b>{formatDelivery(slot, lang)}</b></p>}
          </>
        ) : <p className="muted small">{t('noSlots')}</p>}
      </section>

      <section className="form-card">
        <h3>{t('delivery')}</h3>
        <input className="input" placeholder={t('name')} value={name} onChange={(e) => setName(e.target.value)} />
        <div className="input-row">
          <input className="input" type="tel" placeholder={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} />
          {isTelegram && <button type="button" className="btn btn-soft" onClick={sharePhone}>{t('sharePhone')}</button>}
        </div>
        <textarea className="input" rows={2} placeholder={t('address')} value={address} onChange={(e) => setAddress(e.target.value)} />
        <small className="field-note">{t('addrDetails')}</small>
        <div className="addr-grid">
          {['entrance', 'floor', 'apartment', 'doorCode'].map((k) => (
            <input
              key={k}
              className="input"
              inputMode={k === 'doorCode' ? 'text' : 'numeric'}
              placeholder={t(k)}
              value={addr[k]}
              maxLength={k === 'doorCode' ? 30 : 20}
              onChange={(e) => setAddr((a) => ({ ...a, [k]: e.target.value }))}
            />
          ))}
        </div>
        <div className="loc-actions">
          <button type="button" className={`btn btn-outline ${coords && !pickedLabel ? 'ok' : ''}`} onClick={detectLocation} disabled={locating}>
            📍 {locating ? t('locating') : t('myLocationShort')}
          </button>
          <button type="button" className={`btn btn-outline ${pickedLabel ? 'ok' : ''}`} onClick={() => setMapOpen(true)}>
            🗺 {t('pickOnMap')}
          </button>
        </div>
        {coords ? (
          <p className="loc-picked">✅ {pickedLabel ? `${t('locationPicked')}: ${pickedLabel}` : t('locationOk')}</p>
        ) : <small className="field-note">{t('locationHint')}</small>}
        {mapOpen && (
          <MapPicker
            initial={coords}
            onClose={() => setMapOpen(false)}
            onPick={(p) => {
              setCoords({ latitude: p.latitude, longitude: p.longitude });
              setPickedLabel(p.label || t('mapPointChosen'));
              if (p.label && !address.trim()) setAddress(p.label);
              setMapOpen(false);
            }}
          />
        )}
        <input className="input" placeholder={t('comment')} value={comment} onChange={(e) => setComment(e.target.value)} />
      </section>

      {(cardEnabled || cashEnabled) && (
        <section className="form-card">
          <h3>{t('payMethod')}</h3>
          <div className="pay-methods">
            {cashEnabled && (
              <button type="button" className={method === 'cash' ? 'on' : ''} onClick={() => setMethod('cash')}>
                <span className="pay-ico">💵</span><b>{t('cash')}</b><small>{t('cashSub')}</small>
              </button>
            )}
            {cardEnabled && (
              <button type="button" className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>
                <span className="pay-ico">💳</span><b>{t('card')}</b><small>{t('cardSub')}</small>
              </button>
            )}
          </div>
          {method === 'card' && <p className="made-note">{t('cardNote')}</p>}
        </section>
      )}

      <section className="summary">
        <div className="row"><span>{t('items')}</span><b>{money(cartTotal)}</b></div>
        {addExtra && extra && <div className="row"><span>{extra.name}</span><b>{money(extraPrice)}</b></div>}
        <div className="row"><span>{t('deliveryFee')}</span><b>🚚 {t('deliveryYandex')}</b></div>
        <div className="row total"><span>{t('totalNoDelivery')}</span><b>{money(grandTotal)}</b></div>
        <p className="delivery-note">{t('deliveryNote')}</p>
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
