import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { formatSum, haptic } from '../telegram.js';

export default function ProductSheet({ product, onClose }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (product) {
      setCurrent(product);
      setQty(1);
      requestAnimationFrame(() => setVisible(true));
      document.body.style.overflow = 'hidden';
    } else {
      setVisible(false);
      document.body.style.overflow = '';
    }
  }, [product]);

  if (!current) return null;

  const close = () => {
    setVisible(false);
    setTimeout(() => {
      setCurrent(null);
      onClose();
    }, 250);
  };

  const addToCart = () => {
    add(current, qty);
    haptic('medium');
    close();
  };

  return (
    <div className={visible ? 'sheet-backdrop show' : 'sheet-backdrop'} onClick={close}>
      <div className={visible ? 'sheet show' : 'sheet'} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <button className="sheet-close" onClick={close}>
          ✕
        </button>
        <div className="sheet-content">
          <div className="sheet-img">
            <img src={current.imageUrl} alt={current.name} />
          </div>
          <div className="sheet-info">
            <span className="chip-static">{current.category}</span>
            <h2>{current.name}</h2>
            <p className="muted">{current.description}</p>

            {current.ingredients?.length > 0 && (
              <>
                <h4>Tarkibi</h4>
                <ul className="ingredients">
                  {current.ingredients.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="qty-row">
              <span>Soni</span>
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)}>+</button>
              </div>
            </div>
          </div>
        </div>
        <div className="sheet-cta">
          <button className="btn btn-primary btn-lg" onClick={addToCart}>
            Savatchaga qo'shish — {formatSum(current.newPrice * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
