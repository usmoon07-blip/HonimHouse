import { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { PageTitle } from '../components/Header.jsx';
import { useStore } from '../store/StoreContext.jsx';

export default function Catalog() {
  const { catalog, filter, setFilter, t, loc } = useStore();
  const { products } = catalog;

  const categories = useMemo(() => {
    const seen = new Map();
    products.forEach((p) => { if (!seen.has(p.category)) seen.set(p.category, loc(p, 'category')); });
    return [...seen];
  }, [products, loc]);

  const q = filter.query.trim().toLowerCase();
  const list = products.filter((p) => (filter.category === 'all' || p.category === filter.category)
    && (!q || [p.name, p.nameRu, p.nameEn].some((n) => n && n.toLowerCase().includes(q))));

  return (
    <div className="page">
      <PageTitle title={t('catalogTitle')} subtitle={t('catalogSub')} />

      <label className="search">
        <Search size={18} />
        <input placeholder={t('search')} value={filter.query} onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))} />
        {filter.query && <button type="button" onClick={() => setFilter((f) => ({ ...f, query: '' }))} aria-label="x"><X size={16} /></button>}
      </label>

      <div className="chips h-scroll">
        <button type="button" className={`chip ${filter.category === 'all' ? 'on' : ''}`} onClick={() => setFilter((f) => ({ ...f, category: 'all' }))}>
          {t('allCats')}
        </button>
        {categories.map(([key, label]) => (
          <button key={key} type="button" className={`chip ${filter.category === key ? 'on' : ''}`} onClick={() => setFilter((f) => ({ ...f, category: key }))}>
            {label}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty"><img src="/medallion.png" alt="" className="empty-medallion" /><p>{t('nothing')}</p></div>
      )}
    </div>
  );
}
