import React from 'react';
import { useCart } from '../context/CartContext.jsx';
import { haptic } from '../telegram.js';

const tabs = [
  { id: 'home', icon: '🏠', label: 'Bosh sahifa' },
  { id: 'catalog', icon: '🔍', label: 'Katalog' },
  { id: 'cart', icon: '🛒', label: 'Savatcha' },
  { id: 'profile', icon: '👤', label: 'Profil' },
];

export default function BottomNav({ active, onChange }) {
  const { count } = useCart();
  return (
    <nav className="bottom-nav">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={active === t.id ? 'nav-item active' : 'nav-item'}
          onClick={() => {
            haptic();
            onChange(t.id);
          }}
        >
          <span className="nav-icon-wrap">
            <span className="nav-icon">{t.icon}</span>
            {t.id === 'cart' && count > 0 && <span className="badge">{count}</span>}
          </span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
