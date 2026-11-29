import React, { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { formatSum, haptic } from '../telegram.js';

export default function ProductCard({ product, onOpen }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const quickAdd = (e) => {
    e.stopPropagation();
    add(product);
    haptic('medium');
    setAdded(true);
    setTimeout(() => setAdded(false), 800);
  };

  return (
    <div className="card" onClick={() => onOpen(product)}>
      <div className="card-img">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
        {product.oldPrice > product.newPrice && (
          <span className="discount">-{Math.round((1 - product.newPrice / product.oldPrice) * 100)}%</span>
        )}
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <div className="card-bottom">
          <div className="prices">
            {product.oldPrice > product.newPrice && <span className="old-price">{formatSum(product.oldPrice)}</span>}
            <span className="new-price">{formatSum(product.newPrice)}</span>
          </div>
          <button className={added ? 'add-btn added' : 'add-btn'} onClick={quickAdd} aria-label="Qo'shish">
            {added ? '✓' : '➕'}
          </button>
        </div>
      </div>
    </div>
  );
}
