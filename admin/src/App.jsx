import { useEffect, useState } from 'react';
import { BarChart3, Clapperboard, LogOut, MessageSquareHeart, ReceiptText, Settings as SettingsIcon, UtensilsCrossed } from 'lucide-react';
import NotchNav from './components/NotchNav';
import InstallButton from './components/InstallButton';
import InstallPrompt from './components/InstallPrompt';
import { cameForInstall } from './pwa';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import Orders from './pages/Orders';
import CrudPage from './pages/CrudPage';
import Reviews from './pages/Reviews';
import Settings from './pages/Settings';
import { api, auth, money, setUnauthorizedHandler } from './api';

const PRODUCT_FIELDS = [
  { name: 'imageUrl', label: 'Rasm', type: 'image', full: true, required: true },
  { name: 'name', label: 'Taom nomi', required: true },
  { name: 'category', label: 'Kategoriya', placeholder: "Go'shtli, Sabzavotli...", default: "Go'shtli", datalist: 'categories', required: true },
  { name: 'newPrice', label: "1 dona narxi (so'm)", type: 'number', required: true },
  { name: 'portionSize', label: 'Porsiyada nechta dona', type: 'number', default: 10, required: true },
  { name: 'boxPrice', label: "Bir martalik idishda narxi (so'm)", type: 'number', placeholder: "bo'sh — bu variant ko'rinmaydi" },
  { name: 'trayPrice', label: "Laganda narxi (so'm)", type: 'number', placeholder: "bo'sh — bu variant ko'rinmaydi" },
  { name: 'oldPrice', label: "Eski narx, 1 dona (ixtiyoriy)", type: 'number', placeholder: "ustiga chizilib ko'rinadi" },
  { name: 'badge', label: 'Belgi (ixtiyoriy)', placeholder: 'Hit, Yangi' },
  { name: 'sortOrder', label: 'Tartib raqami', type: 'number', default: 0 },
  { name: 'description', label: "Ta'rif", type: 'textarea', full: true },
  { name: 'ingredients', label: 'Tarkibi (har bir qatorda bittadan)', type: 'lines', full: true },

  { type: 'heading', label: 'Rus tilida (ixtiyoriy)', hint: "Bo'sh qoldirsangiz, o'zbekcha matn ko'rsatiladi" },
  { name: 'nameRu', label: 'Название' },
  { name: 'categoryRu', label: 'Категория' },
  { name: 'descriptionRu', label: 'Описание', type: 'textarea', full: true },
  { name: 'ingredientsRu', label: 'Состав (по одному на строку)', type: 'lines', full: true },

  { type: 'heading', label: 'Ingliz tilida (ixtiyoriy)', hint: "Bo'sh qoldirsangiz, o'zbekcha matn ko'rsatiladi" },
  { name: 'nameEn', label: 'Name' },
  { name: 'categoryEn', label: 'Category' },
  { name: 'descriptionEn', label: 'Description', type: 'textarea', full: true },
  { name: 'ingredientsEn', label: 'Ingredients (one per line)', type: 'lines', full: true },

  { name: 'isActive', label: "Mini App'da ko'rinsin", type: 'toggle', default: true },
];

const PRODUCT_COLUMNS = [
  { key: 'imageUrl', label: 'Rasm', type: 'image' },
  { key: 'name', label: 'Nomi', render: (p) => <><b>{p.name}</b><small>{p.category}{p.badge ? ` · ${p.badge}` : ''}</small></> },
  { key: 'newPrice', label: '1 dona', render: (p) => <b className="price-red">{money(p.newPrice)}</b> },
  { key: 'portionSize', label: 'Porsiya', render: (p) => `${p.portionSize} dona` },
  { key: 'boxPrice', label: 'Idishda', render: (p) => (p.boxPrice ? <b>{money(p.boxPrice)}</b> : <span className="muted">—</span>) },
  { key: 'trayPrice', label: 'Laganda', render: (p) => (p.trayPrice ? <b>{money(p.trayPrice)}</b> : <span className="muted">—</span>) },
  { key: 'ingredients', label: 'Tarkibi', render: (p) => <span className="clamp">{p.ingredients.join(', ') || '—'}</span> },
  { key: 'nameRu', label: 'RU / EN', render: (p) => `${p.nameRu ? '✓' : '—'} / ${p.nameEn ? '✓' : '—'}` },
];

const STORY_FIELDS = [
  { name: 'imageUrl', label: "Rasm (vertikal rasm yaxshi ko'rinadi)", type: 'image', full: true, required: true },
  { name: 'title', label: 'Sarlavha', required: true },
  { name: 'sortOrder', label: 'Tartib raqami', type: 'number', default: 0 },
  { name: 'text', label: 'Matn', type: 'textarea', full: true },
  { name: 'titleRu', label: 'Заголовок (RU)' },
  { name: 'titleEn', label: 'Title (EN)' },
  { name: 'textRu', label: 'Текст (RU)', type: 'textarea', full: true },
  { name: 'textEn', label: 'Text (EN)', type: 'textarea', full: true },
  { name: 'isActive', label: "Ko'rinsin", type: 'toggle', default: true },
];

const STORY_COLUMNS = [
  { key: 'imageUrl', label: 'Rasm', type: 'image' },
  { key: 'title', label: 'Sarlavha', render: (s) => <b>{s.title}</b> },
  { key: 'text', label: 'Matn', render: (s) => <span className="clamp">{s.text || '—'}</span> },
];

const PAGES = [
  { id: 'analytics', label: 'Statistika', Icon: BarChart3 },
  { id: 'orders', label: 'Buyurtmalar', Icon: ReceiptText },
  { id: 'products', label: 'Mahsulotlar', Icon: UtensilsCrossed },
  { id: 'stories', label: 'Stories', Icon: Clapperboard },
  { id: 'reviews', label: 'Izohlar', Icon: MessageSquareHeart },
  { id: 'settings', label: 'Sozlamalar', Icon: SettingsIcon },
];

export default function App() {
  const [authed, setAuthed] = useState(Boolean(auth.token));
  const [askInstall, setAskInstall] = useState(() => cameForInstall() && Boolean(auth.token));
  const [page, setPage] = useState(() => {
    const h = window.location.hash.slice(1);
    return PAGES.some((p) => p.id === h) ? h : 'orders';
  });

  useEffect(() => setUnauthorizedHandler(() => setAuthed(false)), []);
  useEffect(() => { window.location.hash = page; }, [page]);

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />;

  const logout = () => {
    auth.clear();
    setAuthed(false);
  };

  const logo = <span className="brand-logo"><img src="/logo.png" alt="Honim House" /></span>;

  return (
    <div className="layout">
      <NotchNav
        items={PAGES}
        active={page}
        onChange={setPage}
        brand={logo}
        actions={(
          <>
            <InstallButton variant="compact" />
            <button type="button" className="icon-btn" onClick={logout} aria-label="Chiqish"><LogOut size={17} /></button>
          </>
        )}
        header={(
          <div className="brand">
            {logo}
            <div>
              <b>Honim House</b>
              <small>ADMIN PANEL</small>
            </div>
          </div>
        )}
        footer={(
          <div className="side-footer">
            <InstallButton />
            <button type="button" className="logout" onClick={logout}><LogOut size={18} /> <span>Chiqish</span></button>
          </div>
        )}
      />

      {askInstall && <InstallPrompt onDone={() => setAskInstall(false)} />}
      <main key={page} className="content">
        {page === 'analytics' && <Analytics />}
        {page === 'orders' && <Orders />}
        {page === 'products' && (
          <CrudPage
            key="products"
            title="Mahsulotlar"
            subtitle="Taom qo'shish, tahrirlash (narxi, rasmi, nomi) va o'chirish"
            resource={api.products}
            fields={PRODUCT_FIELDS}
            columns={PRODUCT_COLUMNS}
            itemName="taom"
          />
        )}
        {page === 'stories' && (
          <CrudPage
            key="stories"
            title="Stories"
            subtitle="Mini App bosh sahifasining tepasidagi doira shaklidagi bloklar"
            resource={api.stories}
            fields={STORY_FIELDS}
            columns={STORY_COLUMNS}
            itemName="story"
          />
        )}
        {page === 'reviews' && <Reviews />}
        {page === 'settings' && <Settings />}
      </main>
    </div>
  );
}
