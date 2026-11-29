import { ArrowRight, Search, Bike } from 'lucide-react';
import PopularCarousel from '../components/PopularCarousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Img from '../components/Img.jsx';
import { StoriesRow } from '../components/Stories.jsx';
import { ReviewItem } from '../components/ProductSheet.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { tgUser } from '../lib/telegram.js';

function greetKey() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'day';
  return 'evening';
}

export default function Home() {
  const { catalog, me, setTab, setFilter, t, loc } = useStore();
  const name = (me.user?.name || tgUser()?.first_name || t('guest')).split(' ')[0];
  const { products, reviews } = catalog;
  const categories = [...new Set(products.map((p) => p.category))];

  const openCategory = (category) => {
    setFilter({ category, query: '' });
    setTab('catalog');
  };

  return (
    <div className="page">
      <div className="greeting">
        <p>{t(greetKey())} 👋</p>
        <h1>{name}</h1>
        <span>{t('greetingSub')}</span>
      </div>

      <StoriesRow />

      <section className="hero" onClick={() => openCategory('all')}>
        <div className="hero-pattern" aria-hidden />
        <div className="hero-text">
          <span className="chip-light"><Bike size={13} /> {t('heroTag')}</span>
          <h2>{t('heroTitle')}</h2>
          <button type="button" className="btn btn-primary btn-sm">
            {t('heroBtn')} <ArrowRight size={16} />
          </button>
        </div>
        <img src="/logo.png" alt="" className="hero-logo" />
      </section>

      <button type="button" className="search-fake" onClick={() => openCategory('all')}>
        <Search size={18} /> {t('search')}
      </button>

      {categories.length > 1 && (
        <div className="quick-cats h-scroll">
          {categories.map((c) => {
            const cover = products.find((x) => x.category === c);
            return (
              <button key={c} type="button" className="quick-cat" onClick={() => openCategory(c)}>
                <span className="quick-cat-img"><Img src={cover?.imageUrl} alt="" /></span>
                <span>{loc(cover, 'category') || c}</span>
              </button>
            );
          })}
        </div>
      )}

      {products.length > 0 && (
        <section className="block">
          <div className="section-row">
            <h3>{t('popular')}</h3>
            <button type="button" className="link-btn" onClick={() => openCategory('all')}>{t('all')}</button>
          </div>
          {products.length > 2 ? <PopularCarousel products={products.slice(0, 8)} /> : (
            <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          )}
        </section>
      )}

      <section className="stats-strip">
        <div><b>10 000+</b><span>{t('statClients')}</span></div>
        <div><b>30</b><span>{t('statMinutes')}</span></div>
        <div><b>4.9 ★</b><span>{t('statRating')}</span></div>
      </section>

      {reviews.length > 0 && (
        <section className="block">
          <div className="section-row"><h3>{t('reviews')}</h3></div>
          {reviews.slice(0, 3).map((r) => <ReviewItem key={r.id} review={r} showProduct />)}
        </section>
      )}
    </div>
  );
}
