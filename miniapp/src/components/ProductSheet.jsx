import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import BottomSheet from './BottomSheet.jsx';
import Img from './Img.jsx';
import Stars from './Stars.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { dateTime } from '../lib/format.js';
import { defaultVariant, variantsOf } from '../lib/menu.js';

export function ReviewItem({ review, showProduct = false }) {
  const { loc, lang } = useStore();
  const { t } = useStore();
  const productName = review.general ? t('generalFeedback') : loc({ name: review.productName, nameRu: review.productNameRu, nameEn: review.productNameEn }, 'name');
  return (
    <div className="review">
      <div className="review-head">
        <span className="avatar sm">{(review.author || '?').charAt(0).toUpperCase()}</span>
        <div>
          <b>{review.author}</b>
          <small>{showProduct && productName ? `${productName} · ` : ''}{dateTime(review.createdAt, lang).split(',')[0]}</small>
        </div>
        <Stars value={review.rating} size={13} />
      </div>
      <p>{review.text}</p>
    </div>
  );
}

export default function ProductSheet() {
  const { productId, openProduct, productMap, addToCart, t, loc, money } = useStore();
  const product = productMap.get(productId);
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(() => defaultVariant(productMap.get(productId)));
  const [reviews, setReviews] = useState([]);
  const sheetRef = useRef(null);

  useEffect(() => {
    if (!productId) return;
    api.productReviews(productId).then(setReviews).catch(() => setReviews([]));
  }, [productId]);

  if (!product) return null;
  const ingredients = loc(product, 'ingredients') || [];
  const discount = product.oldPrice > product.newPrice;
  const variants = variantsOf(product);
  const chosen = variants.find((v) => v.id === variant) || variants[0];

  return (
    <BottomSheet
      ref={sheetRef}
      onClose={() => openProduct(null)}
      title={loc(product, 'name')}
      hero={(
        <div className="sheet-hero">
          <div className="sheet-hero-bg" aria-hidden />
          <Img src={product.imageUrl} alt={loc(product, 'name')} className="sheet-dish" eager />
        </div>
      )}
      footer={(close) => (
        <button
          type="button"
          className="btn btn-primary btn-block btn-lg"
          onClick={() => { addToCart(product.id, chosen.id, qty); close(); }}
        >
          {t('addToCart', { price: money(chosen.price * qty) })}
        </button>
      )}
    >
      <div className="sheet-pad">
        <span className="chip-static">{loc(product, 'category')}</span>
        <h2 className="sheet-name">{loc(product, 'name')}</h2>
        <div className="sheet-prices">
          {discount && <span className="old-price">{money(product.oldPrice)}</span>}
          <span className="new-price big">{money(chosen.price)}</span>
        </div>
        {loc(product, 'description') && <p className="muted">{loc(product, 'description')}</p>}

        <h4 className="sub-title">{t('chooseVariant')}</h4>
        <div className="variants">
          {variants.map((v) => (
            <button key={v.id} type="button" className={`variant ${chosen.id === v.id ? 'on' : ''}`} onClick={() => setVariant(v.id)}>
              <span className="variant-radio" />
              <span className="variant-text">
                <b>{t(`v_${v.id}`)}</b>
                {v.id !== 'piece' && <small>{t('pcs', { n: v.pieces })}</small>}
              </span>
              <b className="variant-price">{money(v.price)}</b>
            </button>
          ))}
        </div>
        <p className="made-note">{t('madeToOrder')}</p>

        {ingredients.length > 0 && (
          <>
            <h4 className="sub-title">{t('ingredients')}</h4>
            <ul className="ingredients">
              {ingredients.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </>
        )}

        <div className="qty-row">
          <span>{t('quantity')}</span>
          <div className="qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-"><Minus size={16} /></button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(100, q + 1))} aria-label="+"><Plus size={16} /></button>
          </div>
        </div>

        <h4 className="sub-title">{t('reviews')}</h4>
        {reviews.length ? reviews.slice(0, 5).map((r) => <ReviewItem key={r.id} review={r} />) : <p className="muted small">{t('noReviews')}</p>}
      </div>
    </BottomSheet>
  );
}
