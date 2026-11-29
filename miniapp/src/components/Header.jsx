import { ShoppingBag } from 'lucide-react';
import { useStore } from '../store/StoreContext.jsx';

export default function Header() {
  const { cartCount, setTab, t, config } = useStore();
  return (
    <header className="app-top">
      <div className="app-top-bg" aria-hidden />
      <div className="app-top-row">
        <button type="button" className="app-top-logo" onClick={() => setTab('home')} aria-label={t('nav_home')}>
          <img src="/logo.svg" alt="" />
        </button>
        <div className="app-top-title">
          <b className="brand-font">{config?.shop?.name || 'Honim House'}</b>
          <small className="app-top-tagline">{t('tagline')}</small>
        </div>
        <button type="button" className="app-top-btn" onClick={() => setTab('cart')} aria-label={t('nav_cart')}>
          <ShoppingBag size={21} />
          {cartCount > 0 && <span className="dot-badge">{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}

export function PageTitle({ title, subtitle }) {
  return (
    <div className="page-title">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

/** Ingichka lenta: logo + «Mehr bilan tayyorlangan», to'xtovsiz suzib turadi */
export function Ribbon() {
  const { t } = useStore();
  const items = Array.from({ length: 6 });
  return (
    <div className="ribbon" aria-label={t('madeWithLove')}>
      <div className="ribbon-track">
        {[0, 1].map((copy) => (
          <div className="ribbon-group" key={copy} aria-hidden={copy ? true : undefined}>
            {items.map((_, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <span className="ribbon-item" key={i}>
                <img src="/logo.svg" alt="" />
                <b>{t('madeWithLove')}</b>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
