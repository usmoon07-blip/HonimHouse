import { Search } from 'lucide-react';
import PopularCarousel from '../components/PopularCarousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Img from '../components/Img.jsx';
import { StoriesRow } from '../components/Stories.jsx';
import { Ribbon } from '../components/Header.jsx';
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
  const { catalog, me, setTab, setFilter, openReview, t, loc } = useStore();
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
        <p>{t(greetKey())}</p>
        <h1>{name}</h1>
        <span>{t('greetingSub')}</span>
      </div>

      <StoriesRow />
      <Ribbon />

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

      <section className="hero home-cta" onClick={() => openCategory('all')}>
        <div className="hero-ornament" aria-hidden />
        <div className="hero-text">
          <span className="chip-light">{t('heroTag')}</span>
          <h2>{t('heroTitle')}</h2>
          <button type="button" className="btn btn-primary btn-sm">{t('heroBtn')}</button>
        </div>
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


      <section className="stats-strip">
        <div><b>{products.length}</b><span>{t('statKinds')}</span></div>
        <div><b>{t('statLeadVal')}</b><span>{t('statLead')}</span></div>
        <div><b>4.9</b><span>{t('statRating')}</span></div>
      </section>

      <section className="block">
        <div className="section-row">
          <h3>{t('reviews')}</h3>
          <button type="button" className="link-btn" onClick={() => openReview('general')}>{t('leaveFeedback')}</button>
        </div>
        {reviews.slice(0, 3).map((r) => <ReviewItem key={r.id} review={r} showProduct />)}
        <button type="button" className="feedback-cta" onClick={() => openReview('general')}>
          <img src="/medallion.png" alt="" />
          <span><b>{t('leaveFeedback')}</b><small>{t('feedbackCta')}</small></span>
        </button>
      </section>
    </div>
  );
}
