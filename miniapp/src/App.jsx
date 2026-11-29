import { useEffect, useState } from 'react';
import BottomNav from './components/BottomNav.jsx';
import Header from './components/Header.jsx';
import ProductSheet from './components/ProductSheet.jsx';
import ReviewSheet from './components/ReviewSheet.jsx';
import BottomSheet from './components/BottomSheet.jsx';
import PaymentPanel from './components/PaymentPanel.jsx';
import Toast from './components/Toast.jsx';
import { StoryViewer } from './components/Stories.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Home from './screens/Home.jsx';
import Catalog from './screens/Catalog.jsx';
import Cart from './screens/Cart.jsx';
import Profile from './screens/Profile.jsx';
import { useStore } from './store/StoreContext.jsx';
import { storage } from './lib/storage.js';
import { setBackButton } from './lib/telegram.js';

const SCREENS = { home: Home, catalog: Catalog, cart: Cart, profile: Profile };

function Splash({ children }) {
  return (
    <div className="splash">
      <div className="pattern-band" aria-hidden />
      <img src="/logo.png" alt="Honim House" className="splash-logo" />
      {children || <span className="loader" />}
    </div>
  );
}

export default function App() {
  const { status, error, load, tab, setTab, productId, reviewProductId, storyIndex, paymentOrder, openPayment, toast, t, lang } = useStore();
  const [onboarded, setOnboarded] = useState(() => storage.get('onboarded', false));

  const overlayOpen = productId != null || reviewProductId != null || storyIndex != null || paymentOrder != null;
  useEffect(() => {
    if (overlayOpen || !onboarded) return undefined;
    return setBackButton(tab !== 'home' ? () => setTab('home') : null);
  }, [tab, overlayOpen, onboarded, setTab]);

  if (!onboarded) return <Onboarding onDone={() => { storage.set('onboarded', true); setOnboarded(true); }} />;
  if (status === 'loading') return <Splash />;
  if (status === 'error') {
    return (
      <Splash>
        <b>{t('connError')}</b>
        <small className="muted">{error}</small>
        <button type="button" className="btn btn-primary" onClick={load}>{t('retry')}</button>
      </Splash>
    );
  }

  const Screen = SCREENS[tab] || Home;

  return (
    <div className="app">
      <Header />
      <main key={`${tab}-${lang}`} className="screen"><Screen /></main>
      <BottomNav />
      {productId != null && <ProductSheet key={productId} />}
      {reviewProductId != null && <ReviewSheet key={reviewProductId} />}
      {paymentOrder && (
        <BottomSheet title={t('payByCardTitle')} onClose={() => openPayment(null)}>
          <div className="sheet-pad">
            <PaymentPanel order={paymentOrder} onUploaded={() => { openPayment(null); toast(t('receiptToast')); }} />
          </div>
        </BottomSheet>
      )}
      <StoryViewer />
      <Toast />
    </div>
  );
}
