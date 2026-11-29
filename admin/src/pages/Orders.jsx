import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellOff, ReceiptText, RefreshCw, Trash2, Truck, X } from 'lucide-react';
import { api, dateTime, money, STATUSES, STATUS_MAP } from '../api';
import { isSoundReady, playSignal, unlockSound } from '../sound';
import YandexGoModal from '../components/YandexGoModal';
import { courierNote, hasCoords, isTouchDevice, yandexGo, yandexMaps, yandexNavi } from '../maps';

const FILTERS = [{ id: 'ALL', label: 'Hammasi' }, ...STATUSES];
const YANDEX_UZ = {
  new: 'Yaratildi', estimating: 'Narx hisoblanmoqda', ready_for_approval: 'Tasdiq kutilmoqda', accepted: 'Tasdiqlandi', performer_lookup: 'Kuryer qidirilmoqda',
  performer_draft: 'Kuryer qidirilmoqda', performer_found: 'Kuryer topildi', pickup_arrived: 'Kuryer oshxonada', pickuped: 'Kuryer olib ketdi',
  delivery_arrived: 'Kuryer manzilda', delivered: 'Yetkazildi', delivered_finish: 'Yetkazildi', cancelled: 'Bekor qilindi', failed: 'Xato', estimating_failed: 'Narx hisoblanmadi',
};
const VARIANT = { piece: '1 dona', box: 'idishda', tray: 'laganda' };
const delivery = (d) => (d ? new Date(d).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');
const POLL_MS = 5000;

function Location({ value }) {
  return (
    <div className="location-cell">
      {String(value || '').split(' | ').map((p) => (p.startsWith('http')
        ? <a key={p} href={p} target="_blank" rel="noreferrer">Xaritada ochish</a>
        : <span key={p}>{p}</span>))}
    </div>
  );
}

export default function Orders() {
  const [filter, setFilter] = useState('ALL');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sound, setSound] = useState(isSoundReady());
  const [fresh, setFresh] = useState(new Set());
  const [receipt, setReceipt] = useState(null);
  const knownIds = useRef(null);
  const knownReceipts = useRef(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [list, st] = await Promise.all([api.orders(filter), api.stats()]);
      if (knownIds.current) {
        const newOnes = list.filter((o) => !knownIds.current.has(o.id) && o.status === 'KUTILMOQDA');
        if (newOnes.length) {
          playSignal(1);
          setFresh(new Set(newOnes.map((o) => o.id)));
          document.title = `(${newOnes.length}) Yangi buyurtma!`;
          setTimeout(() => { document.title = 'Admin Panel — Honim House'; }, 6000);
        }
      }
      const withReceipt = list.filter((o) => o.receiptUrl).map((o) => o.id);
      if (knownReceipts.current) {
        const newReceipts = withReceipt.filter((id) => !knownReceipts.current.has(id));
        if (newReceipts.length) {
          playSignal(2);
          setFresh(new Set(newReceipts));
        }
      }
      knownReceipts.current = new Set([...(knownReceipts.current || []), ...withReceipt]);
      knownIds.current = new Set([...(knownIds.current || []), ...list.map((o) => o.id)]);
      setOrders(list);
      setStats(st);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    if (status === 'BEKOR_QILINDI' && !window.confirm(`#${order.id}-buyurtma bekor qilinsinmi?\nMijozga botda xabar boradi.`)) return;
    try {
      const updated = await api.setOrderStatus(order.id, status);
      setOrders((list) => list.map((o) => (o.id === order.id ? updated : o)));
      api.stats().then(setStats).catch(() => {});
    } catch (err) {
      alert(err.message);
    }
  };

  const [sending, setSending] = useState(null);
  const [goOrder, setGoOrder] = useState(null);
  const [yandexApi, setYandexApi] = useState(false);
  useEffect(() => { api.settings().then((st) => setYandexApi(Boolean(st.yandexToken))).catch(() => {}); }, []);
  const openYandexGo = (order) => {
    const url = yandexGo(order);
    if (!url) return;
    if (isTouchDevice()) {
      navigator.clipboard?.writeText(courierNote(order)).catch(() => {});
      window.location.href = url;
    } else setGoOrder(order);
  };
  const sendYandex = async (order) => {
    if (!window.confirm(`#${order.id}-buyurtma Yandex Dostavka'ga yuborilsinmi?\nKuryer oshxonaga keladi.`)) return;
    setSending(order.id);
    try {
      const updated = await api.sendYandex(order.id);
      setOrders((list) => list.map((o) => (o.id === order.id ? updated : o)));
      alert(`Yuborildi ✅${updated.yandexPrice ? `\nNarx: ${money(updated.yandexPrice)}` : ''}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(null);
    }
  };
  const refreshYandex = async (order) => {
    try {
      const updated = await api.yandexStatus(order.id);
      setOrders((list) => list.map((o) => (o.id === order.id ? updated : o)));
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (order) => {
    if (!window.confirm(`#${order.id}-buyurtma butunlay o'chirilsinmi?`)) return;
    try {
      await api.deleteOrder(order.id);
      setOrders((list) => list.filter((o) => o.id !== order.id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Buyurtmalar</h1>
          <p className="muted">Har {POLL_MS / 1000} soniyada avtomatik yangilanadi. Holat o'zgarsa, mijozga botda xabar boradi.</p>
        </div>
        <div className="head-actions">
          <button type="button" className={`btn ${sound ? 'btn-soft' : 'btn-outline'}`} onClick={() => setSound(unlockSound())}>
            {sound ? <Bell size={16} /> : <BellOff size={16} />} {sound ? 'Ovoz yoqilgan' : 'Ovozni yoqish'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => load()}><RefreshCw size={16} /> Yangilash</button>
        </div>
      </div>

      {stats && (
        <div className="stats">
          <div className="stat"><small>Yangi (kutilmoqda)</small><b className="rose">{stats.pending}</b></div>
          <div className="stat"><small>Tayyorlanmoqda / yo'lda</small><b className="blue">{stats.active}</b></div>
          <div className="stat"><small>Yetkazilgan</small><b className="green">{stats.delivered}</b></div>
          <div className="stat"><small>Tushum</small><b className="amber">{money(stats.revenue)}</b></div>
          <div className="stat"><small>Bugungi buyurtmalar</small><b>{stats.today}</b></div>
          <div className="stat"><small>Mijozlar</small><b>{stats.customers}</b></div>
          {stats.receipts > 0 && <div className="stat"><small>Chek keldi (tekshiring)</small><b className="rose">{stats.receipts}</b></div>}
        </div>
      )}

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Yetkazish vaqti</th>
              <th>Mijoz</th>
              <th>Telefon</th>
              <th>Nima oldi</th>
              <th>Jami</th>
              <th>Manzil</th>
              <th>To'lov</th>
              <th>Holati</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className={fresh.has(o.id) ? 'fresh' : ''}>
                <td><b>#{o.id}</b></td>
                <td className="nowrap"><b>{delivery(o.deliveryAt)}</b><small>buyurtma: {dateTime(o.createdAt)}</small></td>
                <td>
                  <b>{o.customerName}</b>
                  <small>{o.user?.username ? `@${o.user.username}` : ''}</small>
                  {o.comment && <small className="comment">Izoh: {o.comment}</small>}
                </td>
                <td className="nowrap"><a href={`tel:${o.phone.replace(/\s/g, '')}`}>{o.phone}</a></td>
                <td>
                  <ul className="items">
                    {(Array.isArray(o.items) ? o.items : []).map((i, idx) => (
                      // eslint-disable-next-line react/no-array-index-key
                      <li key={idx}>{i.name}{i.variant ? <span className="muted"> · {VARIANT[i.variant]}{i.variant !== 'piece' ? ` (${i.pieces} dona)` : ''}</span> : null} <b style={{ display: 'inline' }}>× {i.quantity}</b> <span className="muted">— {money(i.price * i.quantity)}</span></li>
                    ))}
                  </ul>
                </td>
                <td className="nowrap"><b>{money(o.total)}</b></td>
                <td>
                  <Location value={o.location} />
                  {[o.entrance && `podyezd ${o.entrance}`, o.floor && `qavat ${o.floor}`, o.apartment && `xonadon ${o.apartment}`, o.doorCode && `domofon ${o.doorCode}`].filter(Boolean).length > 0 && (
                    <small>{[o.entrance && `podyezd ${o.entrance}`, o.floor && `qavat ${o.floor}`, o.apartment && `xonadon ${o.apartment}`, o.doorCode && `domofon ${o.doorCode}`].filter(Boolean).join(', ')}</small>
                  )}
                  <div className="map-links">
                    {hasCoords(o) ? (
                      <button type="button" className="btn btn-ygo btn-xs" onClick={() => openYandexGo(o)}>🚕 Yandex Go</button>
                    ) : (
                      <span className="warn-pill" title="Bot mijozdan lokatsiya so'radi. Yuborsa, shu yerda paydo bo'ladi">⚠️ Lokatsiya yo'q</span>
                    )}
                    <a className="btn btn-outline btn-xs" href={yandexMaps(o)} target="_blank" rel="noreferrer">🗺 Maps</a>
                    {hasCoords(o) && <a className="btn btn-outline btn-xs" href={yandexNavi(o)}>🧭 Navigator</a>}
                  </div>
                  {o.yandexClaimId ? (
                    <button type="button" className="tag yandex" onClick={() => refreshYandex(o)} title="Holatni yangilash">🚕 {YANDEX_UZ[o.yandexStatus] || o.yandexStatus || 'yuborildi'} ⟳</button>
                  ) : yandexApi && hasCoords(o) && ['KUTILMOQDA', 'TAYYORLANMOQDA'].includes(o.status) && (
                    <button type="button" className="btn btn-soft btn-xs yandex-btn" disabled={sending === o.id} onClick={() => sendYandex(o)}>
                      <Truck size={14} /> {sending === o.id ? 'Yuborilmoqda...' : 'Yandex API orqali'}
                    </button>
                  )}
                </td>
                <td>
                  {o.paymentMethod === 'card' ? (
                    <>
                      <span className="tag card">Karta</span>
                      {o.receiptUrl ? (
                        <button type="button" className="receipt-thumb" onClick={() => setReceipt(o)} title="Chekni ko'rish">
                          <img src={o.receiptUrl} alt="Chek" />
                        </button>
                      ) : <small className="muted">chek kutilmoqda</small>}
                    </>
                  ) : <span className="tag cash">Naqd</span>}
                </td>
                <td>
                  <select className={`status-select ${STATUS_MAP[o.status]?.tone}`} value={o.status} onChange={(e) => changeStatus(o, e.target.value)}>
                    {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </td>
                <td>
                  <button type="button" className="icon-btn danger" onClick={() => remove(o)} aria-label="O'chirish"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!orders.length && !loading && <tr><td colSpan={10} className="empty-cell">Buyurtmalar yo'q</td></tr>}
          </tbody>
        </table>
      </div>

      {goOrder && <YandexGoModal order={goOrder} onClose={() => setGoOrder(null)} />}

      {receipt && (
        <div className="modal-backdrop" onMouseDown={() => setReceipt(null)}>
          <div className="receipt-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3><ReceiptText size={20} /> Buyurtma #{receipt.id} cheki</h3>
              <button type="button" className="icon-btn" onClick={() => setReceipt(null)} aria-label="Yopish"><X size={18} /></button>
            </div>
            <a href={receipt.receiptUrl} target="_blank" rel="noreferrer"><img src={receipt.receiptUrl} alt="Chek" /></a>
            <div className="receipt-info">
              <span>{receipt.customerName} · {receipt.phone}</span>
              <b>Kutilgan summa: {money(receipt.total)}</b>
            </div>
            {receipt.status === 'KUTILMOQDA' && (
              <div className="modal-foot">
                <button type="button" className="btn btn-outline" onClick={() => { changeStatus(receipt, 'BEKOR_QILINDI'); setReceipt(null); }}>Bekor qilish</button>
                <button type="button" className="btn btn-primary" onClick={() => { changeStatus(receipt, 'TAYYORLANMOQDA'); setReceipt(null); }}>To'lov to'g'ri — tayyorlash</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
