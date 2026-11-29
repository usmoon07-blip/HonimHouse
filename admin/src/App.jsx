import React, { useState } from 'react';
import Login from './pages/Login.jsx';
import Orders from './pages/Orders.jsx';
import Products from './pages/Products.jsx';
import { auth } from './api/client.js';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(auth.get()));
  const [page, setPage] = useState('orders');

  const logout = () => {
    auth.clear();
    setLoggedIn(false);
  };

  if (!loggedIn) return <Login onSuccess={() => setLoggedIn(true)} />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span>🍕</span> Honim Pizza
        </div>
        <nav>
          <button className={page === 'orders' ? 'side-link active' : 'side-link'} onClick={() => setPage('orders')}>
            📦 Buyurtmalar
          </button>
          <button className={page === 'products' ? 'side-link active' : 'side-link'} onClick={() => setPage('products')}>
            🍕 Mahsulotlar
          </button>
        </nav>
        <button className="side-link logout" onClick={logout}>
          ↩ Chiqish
        </button>
      </aside>
      <main className="content">
        {page === 'orders' && <Orders onUnauthorized={logout} />}
        {page === 'products' && <Products onUnauthorized={logout} />}
      </main>
    </div>
  );
}
