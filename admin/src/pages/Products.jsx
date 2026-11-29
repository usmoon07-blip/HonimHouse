import React, { useCallback, useEffect, useState } from 'react';
import { api, formatSum } from '../api/client.js';
import ProductModal from '../components/ProductModal.jsx';

export default function Products({ onUnauthorized }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      setProducts(await api.products());
      setError('');
    } catch (err) {
      if (err.unauthorized) return onUnauthorized();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (data) => {
    if (editing?.id) await api.updateProduct(editing.id, data);
    else await api.createProduct(data);
    setEditing(null);
    load();
  };

  const remove = async (p) => {
    if (!confirm(`"${p.name}" ni o'chirasizmi?`)) return;
    try {
      await api.deleteProduct(p.id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Mahsulotlar</h1>
          <p className="muted">Jami: {products.length} ta</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          + Yangi pizza
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rasm</th>
              <th>Nomi</th>
              <th>Kategoriya</th>
              <th>Eski narx</th>
              <th>Yangi narx</th>
              <th>Tarkibi</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="center muted">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {!loading && products.length === 0 && (
              <tr>
                <td colSpan={7} className="center muted">
                  Mahsulotlar yo'q
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <img className="thumb" src={p.imageUrl} alt={p.name} />
                </td>
                <td>
                  <div className="strong">{p.name}</div>
                  <div className="muted small clamp">{p.description}</div>
                </td>
                <td>
                  <span className="tag">{p.category}</span>
                </td>
                <td className="muted strike nowrap">{p.oldPrice ? formatSum(p.oldPrice) : '—'}</td>
                <td className="red strong nowrap">{formatSum(p.newPrice)}</td>
                <td className="muted small">{p.ingredients.join(', ') || '—'}</td>
                <td>
                  <div className="actions">
                    <button className="icon-btn" onClick={() => setEditing(p)} title="Tahrirlash">
                      ✏️
                    </button>
                    <button className="icon-btn danger" onClick={() => remove(p)} title="O'chirish">
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <ProductModal product={editing} onClose={() => setEditing(null)} onSave={save} />}
    </div>
  );
}
