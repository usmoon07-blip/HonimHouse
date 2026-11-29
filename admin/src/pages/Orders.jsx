import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, formatDate, formatSum } from '../api/client.js';

const FILTERS = [
  { id: '', label: 'Barchasi' },
  { id: 'KUTILMOQDA', label: 'Kutilmoqda' },
  { id: 'YETKAZILDI', label: 'Yetkazildi' },
];

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    /* ignore */
  }
}

function Location({ value }) {
  const parts = value.split(' | ');
  return (
    <div className="location">
      {parts.map((p) =>
        p.startsWith('http') ? (
          <a key={p} href={p} target="_blank" rel="noreferrer">
            📍 Xaritada ochish
          </a>
        ) : (
          <span key={p}>{p}</span>
        )
      )}
    </div>
  );
}

export default function Orders({ onUnauthorized }) {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newIds, setNewIds] = useState([]);
  const knownIds = useRef(null);

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([api.orders(filter), api.stats()]);
      const ids = list.map((o) => o.id);
      if (knownIds.current) {
        const fresh = ids.filter((id) => !knownIds.current.has(id));
        if (fresh.length) {
          setNewIds((prev) => [...prev, ...fresh]);
          beep();
        }
      }
      knownIds.current = new Set(ids);
      setOrders(list);
      setStats(s);
      setError('');
    } catch (err) {
      if (err.unauthorized) return onUnauthorized();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, onUnauthorized]);

  useEffect(() => {
    knownIds.current = null;
    setLoading(true);
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const toggleStatus = async (o) => {
    const status = o.status === 'KUTILMOQDA' ? 'YETKAZILDI' : 'KUTILMOQDA';
    try {
      await api.setStatus(o.id, status);
      setNewIds((prev) => prev.filter((id) => id !== o.id));
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (o) => {
    if (!confirm(`#${o.id} buyurtmani o'chirasizmi?`)) return;
    try {
      await api.deleteOrder(o.id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Buyurtmalar</h1>
          <p className="muted">Har 5 soniyada avtomatik yangilanadi</p>
        </div>
        <button className="btn btn-outline" onClick={load}>
          ⟳ Yangilash
        </button>
      </div>

      {stats && (
        <div className="stats">
          <div className="stat">
            <span className="muted">Jami buyurtmalar</span>
            <b>{stats.total}</b>
          </div>
          <div className="stat">
            <span className="muted">Kutilmoqda</span>
            <b className="orange">{stats.pending}</b>
          </div>
          <div className="stat">
            <span className="muted">Umumiy tushum</span>
            <b>{formatSum(stats.revenue)}</b>
          </div>
        </div>
      )}

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.id} className={filter === f.id ? 'tab active' : 'tab'} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Mijoz</th>
              <th>Telefon</th>
              <th>Mahsulotlar</th>
              <th>Jami</th>
              <th>Manzil</th>
              <th>Sana</th>
              <th>Holat</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={9} className="center muted">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={9} className="center muted">
                  Buyurtmalar yo'q
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id} className={newIds.includes(o.id) ? 'row-new' : ''}>
                <td>
                  <b>#{o.id}</b>
                  {newIds.includes(o.id) && <span className="new-badge">YANGI</span>}
                </td>
                <td>
                  <div className="strong">{o.user?.name}</div>
                  {o.user?.username && <div className="muted small">@{o.user.username}</div>}
                </td>
                <td>
                  {o.user?.phone ? (
                    <a href={`tel:${o.user.phone}`} className="nowrap">
                      {o.user.phone}
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <ul className="items">
                    {o.items.map((i, idx) => (
                      <li key={idx}>
                        {i.name} <span className="muted">× {i.quantity}</span>
                      </li>
                    ))}
                  </ul>
                  {o.comment && <div className="comment">💬 {o.comment}</div>}
                </td>
                <td className="strong nowrap">{formatSum(o.total)}</td>
                <td>
                  <Location value={o.location} />
                </td>
                <td className="nowrap muted">{formatDate(o.createdAt)}</td>
                <td>
                  <button
                    className={o.status === 'YETKAZILDI' ? 'status done' : 'status pending'}
                    onClick={() => toggleStatus(o)}
                    title="Holatni o'zgartirish"
                  >
                    {o.status === 'YETKAZILDI' ? '✓ Yetkazildi' : '⏳ Kutilmoqda'}
                  </button>
                </td>
                <td>
                  <button className="icon-btn danger" onClick={() => remove(o)} title="O'chirish">
                    🗑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
