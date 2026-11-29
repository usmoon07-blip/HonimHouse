import React, { useState } from 'react';

const empty = { name: '', imageUrl: '', description: '', category: '', oldPrice: '', newPrice: '', ingredients: '' };

export default function ProductModal({ product, onClose, onSave }) {
  const isEdit = Boolean(product?.id);
  const [form, setForm] = useState(() =>
    isEdit
      ? {
          name: product.name,
          imageUrl: product.imageUrl,
          description: product.description,
          category: product.category,
          oldPrice: product.oldPrice ?? '',
          newPrice: product.newPrice,
          ingredients: product.ingredients.join(', '),
        }
      : empty
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({ ...form, oldPrice: form.oldPrice === '' ? null : form.oldPrice });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h2>{isEdit ? 'Pizzani tahrirlash' : 'Yangi pizza'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          {form.imageUrl && <img className="preview" src={form.imageUrl} alt="" onError={(e) => (e.target.style.display = 'none')} onLoad={(e) => (e.target.style.display = 'block')} />}

          <label>
            Nomi *
            <input className="input" value={form.name} onChange={set('name')} required />
          </label>
          <label>
            Rasm URL *
            <input className="input" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://..." required />
          </label>
          <label>
            Ta'rifi
            <textarea className="input" rows={2} value={form.description} onChange={set('description')} />
          </label>
          <div className="grid-2">
            <label>
              Kategoriya *
              <input className="input" value={form.category} onChange={set('category')} placeholder="Klassik" required />
            </label>
            <label>
              Tarkibi (vergul bilan)
              <input className="input" value={form.ingredients} onChange={set('ingredients')} placeholder="Pishloq, Pomidor" />
            </label>
          </div>
          <div className="grid-2">
            <label>
              Eski narx (so'm)
              <input className="input" type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} />
            </label>
            <label>
              Yangi narx (so'm) *
              <input className="input" type="number" min="1" value={form.newPrice} onChange={set('newPrice')} required />
            </label>
          </div>
          {error && <p className="error">{error}</p>}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
    </div>
  );
}
