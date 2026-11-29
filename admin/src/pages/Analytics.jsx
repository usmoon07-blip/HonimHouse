import { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import { api, money, STATUSES } from '../api';

const PERIODS = [
  { id: '1', label: 'Bugun' },
  { id: '7', label: '7 kun' },
  { id: '30', label: '30 kun' },
  { id: '90', label: '90 kun' },
  { id: 'all', label: 'Butun davr' },
];
const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
const LANG_NAMES = { uz: "O'zbekcha", ru: 'Русский', en: 'English' };
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

const fmt = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const compact = (n) => {
  if (n >= 1e9) return `${Math.round(n / 1e8) / 10} mlrd`;
  if (n >= 1e6) return `${Math.round(n / 1e5) / 10} mln`;
  if (n >= 1e4) return `${Math.round(n / 1e3)} ming`;
  return fmt(n);
};
const dayLabel = (iso) => {
  const [, m, d] = iso.split('-');
  return `${Number(d)}-${MONTHS[Number(m) - 1]}`;
};
/** Chiroyli o'q qiymati: 1, 2, 5 × 10^n */
function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function Change({ value, invert = false }) {
  if (value == null) return null;
  const good = invert ? value <= 0 : value >= 0;
  const Icon = value >= 0 ? TrendingUp : TrendingDown;
  return (
    <span className={`delta ${good ? 'up' : 'down'}`}>
      <Icon size={13} /> {value > 0 ? '+' : ''}{value}%
    </span>
  );
}

function Tile({ label, value, sub, change, invert, accent }) {
  return (
    <div className={`kpi ${accent ? 'accent' : ''}`}>
      <small>{label}</small>
      <b>{value}</b>
      <div className="kpi-foot">
        {change !== undefined && <Change value={change} invert={invert} />}
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}

/** Kunlik tushum — ustunli grafik, kursor ostida tooltip */
function RevenueChart({ data }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(700);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const H = 220;
  const pad = { l: 56, r: 8, t: 12, b: 26 };
  const max = niceMax(Math.max(...data.map((d) => d.revenue), 0));
  const innerW = Math.max(width - pad.l - pad.r, 50);
  const innerH = H - pad.t - pad.b;
  const slot = innerW / data.length;
  const barW = Math.max(2, Math.min(24, slot - 2));
  const y = (v) => pad.t + innerH - (v / max) * innerH;
  const ticks = [0, max / 2, max];
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(innerW / 70)));
  const total = data.reduce((s, d) => s + d.revenue, 0);

  if (!total) return <div className="chart-empty">Bu davrda yetkazilgan buyurtmalar yo'q</div>;

  const h = hover != null ? data[hover] : null;
  const hx = hover != null ? pad.l + slot * hover + slot / 2 : 0;

  return (
    <div className="chart" ref={wrapRef} onMouseLeave={() => setHover(null)}>
      <svg width={width} height={H} role="img" aria-label="Kunlik tushum grafigi">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="axis">{compact(t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + slot * i + (slot - barW) / 2;
          const bh = Math.max(0, y(0) - y(d.revenue));
          const r = Math.min(4, barW / 2, bh);
          return (
            <g key={d.date}>
              {bh > 0 && (
                <path
                  className={`bar ${hover === i ? 'on' : ''}`}
                  d={`M${x},${y(0)} V${y(d.revenue) + r} Q${x},${y(d.revenue)} ${x + r},${y(d.revenue)} H${x + barW - r} Q${x + barW},${y(d.revenue)} ${x + barW},${y(d.revenue) + r} V${y(0)} Z`}
                />
              )}
              {i % labelEvery === 0 && <text x={pad.l + slot * i + slot / 2} y={H - 8} textAnchor="middle" className="axis">{dayLabel(d.date)}</text>}
              <rect x={pad.l + slot * i} y={pad.t} width={slot} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} />
            </g>
          );
        })}
        <line x1={pad.l} x2={width - pad.r} y1={y(0)} y2={y(0)} className="baseline" />
      </svg>
      {h && (
        <div className="tooltip" style={{ left: Math.min(Math.max(hx, 90), width - 90), top: Math.max(y(h.revenue) - 74, 0) }}>
          <b>{dayLabel(h.date)}</b>
          <span>Tushum: <b>{money(h.revenue)}</b></span>
          <span>Buyurtmalar: {h.orders} · yetkazilgan: {h.delivered}</span>
        </div>
      )}
    </div>
  );
}

/** Gorizontal ustunlar ro'yxati (bitta rang, qiymat oxirida) */
function BarList({ rows, format = fmt, max }) {
  const m = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="barlist">
      {rows.map((r) => (
        <div key={r.key || r.label} className="barlist-row" title={`${r.label}: ${format(r.value)}`}>
          <span className="barlist-label">{r.label}</span>
          <span className="barlist-track"><i style={{ width: `${m ? (r.value / m) * 100 : 0}%` }} /></span>
          <span className="barlist-value">{format(r.value)}{r.note && <small>{r.note}</small>}</span>
        </div>
      ))}
    </div>
  );
}

/** Kichik ustunli grafik (soatlar / hafta kunlari) */
function MiniColumns({ rows, labelOf, every = 1 }) {
  const max = Math.max(...rows.map((r) => r.orders), 1);
  const peak = rows.reduce((a, b) => (b.orders > a.orders ? b : a), rows[0]);
  return (
    <div className="mini-cols">
      {rows.map((r, i) => (
        <div key={i} className="mini-col" title={`${labelOf(r)}: ${r.orders} ta buyurtma`}>
          <span className="mini-col-bar"><i className={r === peak && r.orders ? 'peak' : ''} style={{ height: `${(r.orders / max) * 100}%` }} /></span>
          <small>{i % every === 0 ? labelOf(r) : ''}</small>
        </div>
      ))}
    </div>
  );
}

const STATUS_CLS = { KUTILMOQDA: 'st-warn', TAYYORLANMOQDA: 'st-gold', YOLDA: 'st-blue', YETKAZILDI: 'st-good', BEKOR_QILINDI: 'st-bad' };

function StatusBar({ statuses, total }) {
  const label = (id) => STATUSES.find((s) => s.id === id)?.label || id;
  const sum = total || 1;
  return (
    <div>
      <div className="stack">
        {statuses.filter((p) => p.count > 0).map((p) => (
          <i key={p.status} className={STATUS_CLS[p.status]} style={{ flexGrow: p.count }} title={`${label(p.status)}: ${p.count}`} />
        ))}
        {!total && <i className="st-empty" style={{ flexGrow: 1 }} />}
      </div>
      <div className="legend">
        {statuses.map((p) => (
          <span key={p.status}><i className={STATUS_CLS[p.status]} /> {label(p.status)} <b>{p.count}</b> <small>({Math.round((p.count / sum) * 100)}%)</small></span>
        ))}
      </div>
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.analytics(period)
      .then((d) => { setData(d); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, [period]); // eslint-disable-line react-hooks/exhaustive-deps

  const top = useMemo(() => data?.products.find((c) => c.qty > 0), [data]);
  const s = data?.summary;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Statistika</h1>
          <p className="muted">Sotuvlar, taomlar va mijozlar bo'yicha asosiy ko'rsatkichlar</p>
        </div>
        <div className="head-actions">
          <div className="tabs no-margin">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" className={period === p.id ? 'on' : ''} onClick={() => setPeriod(p.id)}>{p.label}</button>
            ))}
          </div>
          <button type="button" className="btn btn-outline" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''} /> Yangilash</button>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}
      {!data && !error && <div className="muted">Yuklanmoqda...</div>}

      {data && (
        <>
          <div className="kpis">
            <Tile accent label="Tushum (yetkazilgan)" value={money(s.revenue)} change={s.revenueChange} sub={data.period !== 'all' ? 'oldingi davrga nisbatan' : null} />
            <Tile label="Buyurtmalar" value={fmt(s.orders)} change={s.ordersChange} sub={`${s.delivered} ta yetkazildi`} />
            <Tile label="O'rtacha chek" value={money(s.avgCheck)} change={s.avgCheckChange} />
            <Tile label="Sotilgan honim" value={`${fmt(s.portions)} dona`} sub={`${s.extraShare}% buyurtmada qo'shimcha`} />
            <Tile label="Yetkazish vaqti" value={s.medianDeliveryMin != null ? `${s.medianDeliveryMin} daqiqa` : '—'} sub="buyurtmadan yetkazilgunicha (mediana)" />
            <Tile label="Jarayonda" value={`${s.active} ta`} sub={`${money(s.activeAmount)} kutilmoqda`} />
            <Tile label="Bekor qilingan" value={`${s.cancelled} ta`} sub={`${s.cancelRate}% buyurtmalar`} invert />
            <Tile label="Karta orqali to'lov" value={`${s.cardShare}%`} sub="qolgani — naqd" />
          </div>

          <section className="panel">
            <div className="panel-head">
              <h3>Kunlik tushum</h3>
              <small className="muted">oxirgi {data.daily.length} kun · yetkazilgan buyurtmalar</small>
            </div>
            <RevenueChart data={data.daily} />
            <details className="table-toggle">
              <summary>Jadval ko'rinishi</summary>
              <table>
                <thead><tr><th>Sana</th><th>Buyurtmalar</th><th>Yetkazilgan</th><th>Tushum</th></tr></thead>
                <tbody>
                  {[...data.daily].reverse().filter((d) => d.orders).map((d) => (
                    <tr key={d.date}><td>{dayLabel(d.date)}</td><td>{d.orders}</td><td>{d.delivered}</td><td>{money(d.revenue)}</td></tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>Taomlar reytingi</h3>
              {top && <small className="muted">Eng ko'p sotilgan: <b>{top.name}</b> — {top.qty} dona</small>}
            </div>
            <div className="table-wrap flat">
              <table>
                <thead>
                  <tr><th>#</th><th>Taom</th><th>Sotildi</th><th>Tushum</th><th>Buyurtmalar</th><th>Reyting</th></tr>
                </thead>
                <tbody>
                  {data.products.map((c, i) => {
                    const maxRev = Math.max(...data.products.map((x) => x.revenue), 1);
                    return (
                      <tr key={c.id} className={c.isActive ? '' : 'dim'}>
                        <td><b>{i + 1}</b></td>
                        <td><b>{c.name}</b><small>{money(c.price)}</small></td>
                        <td><b className="big-num">{c.qty}</b><small>dona · {c.portions} porsiya</small></td>
                        <td className="rev-cell">
                          <span>{money(c.revenue)}</span>
                          <span className="inline-bar"><i style={{ width: `${(c.revenue / maxRev) * 100}%` }} /></span>
                          <small>{c.share}% tushum</small>
                        </td>
                        <td>{c.orders}</td>
                        <td>{c.rating ? `${c.rating} / 5` : '—'}<small>{c.reviews} izoh</small></td>
                      </tr>
                    );
                  })}
                  {!data.products.length && <tr><td colSpan={6} className="empty-cell">Taomlar yo'q</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <div className="panel-grid">
            <section className="panel">
              <div className="panel-head"><h3>Sotuv voronkasi</h3><small className="muted">tanlangan davrda, noyob odamlar</small></div>
              <BarList
                rows={data.funnel.map((f, i) => ({
                  key: f.key,
                  label: f.label,
                  value: f.value,
                  note: i > 0 && data.funnel[i - 1].value ? `${Math.round((f.value / data.funnel[i - 1].value) * 100)}%` : null,
                }))}
              />
              <p className="muted small-text">Foiz — oldingi bosqichdan o'tganlar ulushi.</p>
            </section>

            <section className="panel">
              <div className="panel-head"><h3>Buyurtmalar holati</h3><small className="muted">{s.orders} ta buyurtma</small></div>
              <StatusBar statuses={data.statuses} total={s.orders} />
            </section>

            <section className="panel">
              <div className="panel-head"><h3>Mijozlar</h3><small className="muted">botdagi barcha foydalanuvchilar</small></div>
              <div className="mini-kpis grid2">
                <div><small>Jami foydalanuvchilar</small><b>{fmt(data.audience.total)}</b><span>+{data.audience.newUsers} yangi (davrda)</span></div>
                <div><small>Xaridorlar</small><b>{fmt(data.audience.buyers)}</b><span>{data.audience.buyerRate}% foydalanuvchilardan</span></div>
                <div><small>Doimiy mijozlar</small><b>{fmt(data.audience.repeatBuyers)}</b><span>2 va undan ko'p buyurtma</span></div>
                <div><small>Bir mijoz qiymati</small><b>{money(data.audience.ltv)}</b><span>o'rtacha jami xarid</span></div>
              </div>
              <h4 className="sub-h">Tillar</h4>
              <BarList rows={data.audience.languages.map((l) => ({ key: l.lang, label: LANG_NAMES[l.lang], value: l.count }))} />
            </section>

            <section className="panel">
              <div className="panel-head"><h3>Faol vaqtlar</h3><small className="muted">buyurtmalar, Toshkent vaqti</small></div>
              <h4 className="sub-h">Soatlar</h4>
              <MiniColumns rows={data.hours} labelOf={(r) => `${r.hour}`} every={3} />
              <h4 className="sub-h">Hafta kunlari</h4>
              <MiniColumns rows={data.weekdays} labelOf={(r) => WEEKDAYS[r.day]} />
              <p className="muted small-text">To'q rang — eng faol vaqt. Kuryerlar va reklamani shu vaqtga moslang.</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
