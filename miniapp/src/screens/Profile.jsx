import { useState } from 'react';
import { ChevronDown, CreditCard, Instagram, MapPin, MessageSquareHeart, Phone, ReceiptText, RotateCcw, Send } from 'lucide-react';
import { PageTitle } from '../components/Header.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { LANGS } from '../lib/i18n.js';
import { dateTime, initials } from '../lib/format.js';
import { haptic, isTelegram, openLink, tgUser } from '../lib/telegram.js';

const STATUS_TONE = { KUTILMOQDA: 'amber', TAYYORLANMOQDA: 'blue', YOLDA: 'blue', YETKAZILDI: 'green', BEKOR_QILINDI: 'red' };

function OrderCard({ order }) {
  const { productMap, me, setCart, setTab, toast, openPayment, openReview, t, lang, loc, money } = useStore();
  const [open, setOpen] = useState(false);
  const items = Array.isArray(order.items) ? order.items : [];

  const reorder = () => {
    const next = items.filter((i) => i.productId && productMap.has(i.productId)).map((i) => ({ productId: i.productId, quantity: i.quantity }));
    if (!next.length) return toast(t('unavailable'), 'warn');
    haptic.medium();
    setCart(next);
    setTab('cart');
    return undefined;
  };

  return (
    <div className={`order-card ${open ? 'open' : ''}`}>
      <button type="button" className="order-head" onClick={() => setOpen((v) => !v)}>
        <div>
          <b>{t('orderN', { id: order.id })}</b>
          <small>{dateTime(order.createdAt, lang)} · {money(order.total)}</small>
        </div>
        <span className={`status ${STATUS_TONE[order.status]}`}>{t(`status_${order.status}`)}</span>
        <ChevronDown size={18} className="chev" />
      </button>

      {order.status === 'KUTILMOQDA' && order.paymentMethod === 'card' && (
        order.receiptUrl
          ? <div className="order-pay done"><ReceiptText size={15} /> {t('receiptSent')}</div>
          : <button type="button" className="order-pay" onClick={() => openPayment(order)}><CreditCard size={15} /> {t('payAndUpload')}</button>
      )}

      {open && (
        <div className="order-body">
          {items.map((i, idx) => {
            const p = i.productId && productMap.get(i.productId);
            const reviewed = me.reviews.some((r) => r.productId === i.productId);
            return (
              // eslint-disable-next-line react/no-array-index-key
              <div key={idx} className="order-line">
                <span>{(p && loc(p, 'name')) || i.name} × {i.quantity}</span>
                <b>{money(i.price * i.quantity)}</b>
                {order.status === 'YETKAZILDI' && p && (
                  <button type="button" className="mini-link" onClick={() => openReview(p.id)}>
                    <MessageSquareHeart size={13} /> {reviewed ? t('myReview') : t('leaveReview')}
                  </button>
                )}
              </div>
            );
          })}
          <div className="order-line total"><span>{t('total')}</span><b>{money(order.total)}</b></div>
          {order.location && <p className="order-addr"><MapPin size={13} /> {order.location.split(' | ')[0]}</p>}
        </div>
      )}
      <button type="button" className="btn btn-soft btn-block btn-sm reorder-btn" onClick={reorder}>
        <RotateCcw size={15} /> {t('reorder')}
      </button>
    </div>
  );
}

export default function Profile() {
  const { me, orders, config, setTab, t, lang, setLang } = useStore();
  const tu = tgUser();
  const name = me.user?.name || [tu?.first_name, tu?.last_name].filter(Boolean).join(' ') || t('guest');
  const username = me.user?.username || tu?.username;
  const shop = config?.shop || {};

  return (
    <div className="page">
      <PageTitle title={t('profile')} />

      <section className="profile-card">
        <div className="profile-pattern" aria-hidden />
        <span className="avatar big">{tu?.photo_url ? <img src={tu.photo_url} alt="" /> : initials(name)}</span>
        <div className="profile-info">
          <b>{name}</b>
          {username && <small>@{username}</small>}
          {me.user?.phone && <small>{me.user.phone}</small>}
        </div>
      </section>

      <section className="block">
        <h3>{t('myOrders')}</h3>
        {orders.length ? orders.map((o) => <OrderCard key={o.id} order={o} />) : (
          <div className="empty small">
            <p>{isTelegram ? t('noOrders') : t('openInTg')}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('catalog')}>{t('firstOrder')}</button>
          </div>
        )}
      </section>

      <section className="block">
        <h3>{t('language')}</h3>
        <div className="lang-switch">
          {LANGS.map((l) => (
            <button key={l.id} type="button" className={lang === l.id ? 'on' : ''} onClick={() => { haptic.select(); setLang(l.id); }}>{l.label}</button>
          ))}
        </div>
      </section>

      <section className="block">
        <h3>{t('contacts')}</h3>
        <div className="author-card">
          <div className="author-head">
            <img src="/logo.png" alt="" className="author-logo" />
            <div>
              <b className="brand-font">{shop.name || 'Honim House'}</b>
              <small>PIZZA · DELIVERY</small>
            </div>
          </div>
          <div className="contact-list">
            {shop.telegram && (
              <button type="button" className="contact" onClick={() => openLink(`https://t.me/${shop.telegram}`)}>
                <Send size={18} /><span><small>Telegram</small>@{shop.telegram}</span>
              </button>
            )}
            {shop.instagram && (
              <button type="button" className="contact" onClick={() => openLink(`https://instagram.com/${shop.instagram}`)}>
                <Instagram size={18} /><span><small>Instagram</small>{shop.instagram}</span>
              </button>
            )}
            {shop.phone && (
              <a className="contact" href={`tel:${shop.phone.replace(/\s/g, '')}`}>
                <Phone size={18} /><span><small>{t('contacts')}</small>{shop.phone}</span>
              </a>
            )}
            {shop.address && (
              <div className="contact"><MapPin size={18} /><span><small>📍</small>{shop.address}</span></div>
            )}
          </div>
        </div>
      </section>

      <p className="made-by">
        {t('madeBy').split('usmoai').map((part, i) => (i === 0 ? part : (
          <span key={`${part}${i}`}>
            <button type="button" className="made-by-link" onClick={() => openLink('https://t.me/usmoai')}>@usmoai <Send size={10} /></button>
            {part}
          </span>
        )))}
      </p>
    </div>
  );
}
