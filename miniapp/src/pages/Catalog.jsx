import React, { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';

export default function Catalog({ products, loading, error, reload, openProduct }) {
  const [category, setCategory] = useState('Barchasi');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => ['Barchasi', ...new Set(products.map((p) => p.category))], [products]);

  const filtered = products.filter(
    (p) =>
      (category === 'Barchasi' || p.category === category) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div>
      <h1 className="page-title">Katalog</h1>

      <div className="search">
        <span>🔍</span>
        <input placeholder="Pizza qidirish..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="chips">
        {categories.map((c) => (
          <button key={c} className={c === category ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {error && (
        <div className="empty">
          <p>{error}</p>
          <button className="btn btn-outline" onClick={reload}>
            Qayta urinish
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card skeleton" />
          ))}
        </div>
      ) : filtered.length === 0 && !error ? (
        <div className="empty">
          <div className="empty-emoji">🤷</div>
          <p>Hech narsa topilmadi</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={openProduct} />
          ))}
        </div>
      )}
    </div>
  );
}
