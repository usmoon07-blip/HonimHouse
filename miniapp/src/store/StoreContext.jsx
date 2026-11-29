import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setApiLang } from '../lib/api.js';
import { L, detectLang, translate } from '../lib/i18n.js';
import { money as fmtMoney } from '../lib/format.js';
import { storage } from '../lib/storage.js';
import { haptic, isTelegram } from '../lib/telegram.js';
import { defaultVariant, variantPrice } from '../lib/menu.js';

const StoreContext = createContext(null);

const EMPTY_CATALOG = { products: [], stories: [], reviews: [] };
const EMPTY_ME = { user: null, delivered: [], reviews: [] };

export function StoreProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const l = storage.get('lang', null) || detectLang();
    setApiLang(l);
    return l;
  });
  const [config, setConfig] = useState(null);
  const [catalog, setCatalog] = useState(EMPTY_CATALOG);
  const [me, setMe] = useState(EMPTY_ME);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  /** Savatcha: [{ productId, variant, quantity }] — narx har doim katalogdan olinadi */
  const [cart, setCart] = useState(() => storage.get('cart2', []));
  const [tab, setTabState] = useState('home');
  const [filter, setFilter] = useState({ category: 'all', query: '' });
  const [productId, setProductId] = useState(null);
  const [reviewProductId, setReviewProductId] = useState(null);
  const [storyIndex, setStoryIndex] = useState(null);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => storage.set('cart2', cart), [cart]);

  const t = useCallback((key, params) => translate(lang, key, params), [lang]);
  const loc = useCallback((obj, field) => L(obj, field, lang), [lang]);
  const money = useCallback((n) => fmtMoney(n, lang), [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    setApiLang(next);
    storage.set('lang', next);
    document.documentElement.lang = next;
    if (isTelegram) api.setLanguage(next).catch(() => {});
  }, []);

  const toast = useCallback((text, tone = 'ok') => {
    clearTimeout(toastTimer.current);
    setToastMsg({ text, tone, key: Date.now() });
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const refreshCatalog = useCallback(async () => {
    const data = await api.catalog();
    setCatalog(data);
    return data;
  }, []);

  const refreshMe = useCallback(async () => {
    if (!isTelegram) return;
    try {
      const [meData, ordersData] = await Promise.all([api.me(), api.myOrders()]);
      setMe(meData);
      setOrders(ordersData);
      const serverLang = meData?.user?.language;
      if (serverLang && serverLang !== storage.get('lang', null)) {
        setLangState(serverLang);
        setApiLang(serverLang);
        storage.set('lang', serverLang);
        document.documentElement.lang = serverLang;
      }
    } catch {
      /* Telegram'dan tashqarida shaxsiy ma'lumotlarsiz ishlaydi */
    }
  }, []);

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const [cfg] = await Promise.all([api.config(), refreshCatalog(), refreshMe()]);
      setConfig(cfg);
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, [refreshCatalog, refreshMe]);

  useEffect(() => {
    load();
  }, [load]);

  const productMap = useMemo(() => new Map(catalog.products.map((p) => [p.id, p])), [catalog.products]);

  // Menyudan olib tashlangan taomlarni savatchadan tozalash
  useEffect(() => {
    if (status !== 'ready') return;
    setCart((prev) => {
      const next = prev.filter((i) => variantPrice(productMap.get(i.productId), i.variant));
      return next.length === prev.length ? prev : next;
    });
  }, [status, productMap]);

  const setTab = useCallback((next) => {
    setTabState(next);
    window.scrollTo({ top: 0 });
  }, []);

  const addToCart = useCallback((id, variant, qty = 1) => {
    const v = variant || defaultVariant(productMap.get(id));
    setCart((prev) => {
      const found = prev.find((i) => i.productId === id && i.variant === v);
      if (found) return prev.map((i) => (i === found ? { ...i, quantity: Math.min(i.quantity + qty, 100) } : i));
      return [...prev, { productId: id, variant: v, quantity: qty }];
    });
    haptic.success();
    toast(translate(lang, 'added'));
  }, [toast, lang, productMap]);

  const setQty = useCallback((id, variant, quantity) => {
    haptic.light();
    const same = (i) => i.productId === id && i.variant === variant;
    setCart((prev) => (quantity <= 0
      ? prev.filter((i) => !same(i))
      : prev.map((i) => (same(i) ? { ...i, quantity: Math.min(quantity, 100) } : i))));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartItems = useMemo(
    () => cart
      .map((i) => {
        const product = productMap.get(i.productId);
        return { ...i, product, price: variantPrice(product, i.variant) };
      })
      .filter((i) => i.product && i.price),
    [cart, productMap],
  );
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);

  const value = {
    lang, setLang, t, loc, money,
    config, catalog, me, orders, status, error, load, refreshMe, refreshCatalog,
    cart, cartItems, cartCount, cartTotal, addToCart, setQty, clearCart, setCart,
    tab, setTab, filter, setFilter,
    productId, openProduct: setProductId, productMap,
    reviewProductId, openReview: setReviewProductId,
    storyIndex, setStoryIndex,
    paymentOrder, openPayment: setPaymentOrder,
    toastMsg, toast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
