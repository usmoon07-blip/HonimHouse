import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import Img from './Img.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { defaultVariant, variantPrice } from '../lib/menu.js';

export default function ProductCard({ product, wide = false }) {
  const { addToCart, openProduct, loc, money, t } = useStore();
  const [added, setAdded] = useState(false);
  const discount = product.oldPrice > product.newPrice ? Math.round((1 - product.newPrice / product.oldPrice) * 100) : 0;

  const quickAdd = (e) => {
    e.stopPropagation();
    addToCart(product.id, defaultVariant(product));
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  return (
    <div className={`card ${wide ? 'wide' : ''}`} role="button" tabIndex={0} onClick={() => openProduct(product.id)}>
      <div className="card-img">
        <Img src={product.imageUrl} alt={loc(product, 'name')} />
        {discount > 0 && <span className="discount">-{discount}%</span>}
        {product.badge && <span className="badge-tag">{product.badge}</span>}
      </div>
      <div className="card-body">
        <h3>{loc(product, 'name')}</h3>
        {product.rating ? <span className="card-rating">{product.rating.toFixed(1)} / 5</span> : null}
        <div className="card-bottom">
          <div className="prices">
            {discount > 0 && <span className="old-price">{money(product.oldPrice)}</span>}
            <span className="new-price">{money(variantPrice(product, defaultVariant(product)))}</span>
            <span className="price-note">
              {defaultVariant(product) === 'piece' ? t('v_piece') : `${t('pcs', { n: product.portionSize })} · ${t('perPiece', { price: money(product.newPrice) })}`}
            </span>
          </div>
          <button type="button" className={`add-btn ${added ? 'added' : ''}`} onClick={quickAdd} aria-label="+">
            {added ? <Check size={18} strokeWidth={3} /> : <Plus size={18} strokeWidth={3} />}
          </button>
        </div>
      </div>
    </div>
  );
}
