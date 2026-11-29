import { ShoppingBag } from 'lucide-react';
import { useStore } from '../store/StoreContext.jsx';

export default function Header() {
  const { cartCount, setTab, t, config } = useStore();
  return (
    <header className="app-top">
      <div className="app-top-bg" aria-hidden />
      <div className="app-top-row">
        <button type="button" className="app-top-logo" onClick={() => setTab('home')} aria-label={t('nav_home')}>
          <img src="/logo.png" alt="" />
        </button>
        <div className="app-top-title">
          <small>{t('madeWithLove').toUpperCase()}</small>
          <b className="brand-font">{config?.shop?.name || 'Honim House'}</b>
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
