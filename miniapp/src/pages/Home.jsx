import React from 'react';
import Stories from '../components/Stories.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { getTelegramUser } from '../telegram.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Xayrli tong';
  if (h < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}

export default function Home({ products, loading, openProduct, goTo }) {
  const user = getTelegramUser();
  const name = user?.first_name || 'Mehmon';

  return (
    <div className="home">
      <header className="header">
        <div>
          <p className="muted small">{greeting()} 👋</p>
          <h1 className="header-name">{name}</h1>
        </div>
        <div className="avatar">
          {user?.photo_url ? <img src={user.photo_url} alt="" /> : name.charAt(0).toUpperCase()}
        </div>
      </header>

      <Stories />

      <section className="hero" onClick={() => goTo('catalog')}>
        <div className="hero-text">
          <span className="hero-tag">30 daqiqada yetkazamiz</span>
          <h2>Issiqqina pizza buyurtma qiling</h2>
          <button className="btn btn-white">Yangi buyurtma berish →</button>
        </div>
        <div className="hero-emoji">🍕</div>
      </section>

      <div className="section-head">
        <h3>Ommabop</h3>
        <button className="link" onClick={() => goTo('catalog')}>
          Barchasi
        </button>
      </div>

      {loading ? (
        <div className="grid">
          {[1, 2].map((i) => (
            <div key={i} className="card skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} onOpen={openProduct} />
          ))}
        </div>
      )}
    </div>
  );
}
