import React, { useCallback, useEffect, useState } from 'react';
import Onboarding from './components/Onboarding.jsx';
import BottomNav from './components/BottomNav.jsx';
import ProductSheet from './components/ProductSheet.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import Cart from './pages/Cart.jsx';
import Profile from './pages/Profile.jsx';
import { api } from './api/client.js';
import { storage } from './telegram.js';

export default function App() {
  const [onboarded, setOnboarded] = useState(() => storage.get('onboarded', false));
  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const loadProducts = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .getProducts()
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(loadProducts, [loadProducts]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  if (!onboarded) {
    return (
      <Onboarding
        onFinish={() => {
          storage.set('onboarded', true);
          setOnboarded(true);
        }}
      />
    );
  }

  const shared = { products, loading, error, reload: loadProducts, openProduct: setSelected, goTo: setTab };

  return (
    <div className="app">
      <main className="page">
        {tab === 'home' && <Home {...shared} />}
        {tab === 'catalog' && <Catalog {...shared} />}
        {tab === 'cart' && <Cart {...shared} />}
        {tab === 'profile' && <Profile {...shared} />}
      </main>
      <BottomNav active={tab} onChange={setTab} />
      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
