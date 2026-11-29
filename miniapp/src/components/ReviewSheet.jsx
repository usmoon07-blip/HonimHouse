import { useRef, useState } from 'react';
import BottomSheet from './BottomSheet.jsx';
import Stars from './Stars.jsx';
import Img from './Img.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { haptic } from '../lib/telegram.js';

export default function ReviewSheet() {
  const { reviewProductId, openReview, me, productMap, refreshMe, refreshCatalog, toast, t, loc } = useStore();
  const general = reviewProductId === 'general';
  const existing = me.reviews.find((r) => (general ? r.productId == null : r.productId === reviewProductId));
  const [rating, setRating] = useState(existing?.rating || 5);
  const [text, setText] = useState(existing?.text || '');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const sheetRef = useRef(null);
  const product = general ? null : productMap.get(reviewProductId);

  const submit = async () => {
    if (text.trim().length < 3) return setError(t('writeOpinion'));
    setSending(true);
    setError('');
    try {
      await api.addReview({ productId: general ? null : reviewProductId, rating, text: text.trim() });
      haptic.success();
      await Promise.all([refreshMe(), refreshCatalog()]);
      toast(t('reviewThanks'));
      sheetRef.current?.close();
    } catch (err) {
      haptic.error();
      setError(err.message);
    } finally {
      setSending(false);
    }
    return undefined;
  };

  return (
    <BottomSheet
      ref={sheetRef}
      onClose={() => openReview(null)}
      title={general ? t('feedbackTitle') : t('reviewTitle')}
      footer={() => (
        <button type="button" className="btn btn-primary btn-block" disabled={sending} onClick={submit}>
          {sending ? t('sending') : t('sendReview')}
        </button>
      )}
    >
      <div className="sheet-pad">
        {general && (
          <div className="review-product">
            <span className="cart-thumb"><img src="/logo.png" alt="" style={{ width: '100%', height: '100%' }} /></span>
            <b>Honim House</b>
          </div>
        )}
        {product && (
          <div className="review-product">
            <span className="cart-thumb"><Img src={product.imageUrl} alt="" /></span>
            <b>{loc(product, 'name')}</b>
          </div>
        )}
        <div className="rate-box">
          <Stars value={rating} size={34} onChange={(n) => { haptic.select(); setRating(n); }} />
          <span>{t(`rate${rating}`)}</span>
        </div>
        <label className="field">
          <span>{t('yourOpinion')}</span>
          <textarea rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={general ? t('feedbackPh') : t('opinionPh')} />
        </label>
        {error && <div className="form-error">{error}</div>}
      </div>
    </BottomSheet>
  );
}
