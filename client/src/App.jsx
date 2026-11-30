import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, MENU } from './data/menu.js';
import { lineKey, inr, computeBill } from './lib/pricing.js';
import Header from './components/Header.jsx';
import RestaurantHero from './components/RestaurantHero.jsx';
import OffersStrip from './components/OffersStrip.jsx';
import CategoryNav from './components/CategoryNav.jsx';
import MenuSection from './components/MenuSection.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Checkout from './components/Checkout.jsx';
import OrderSuccess from './components/OrderSuccess.jsx';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export default function App() {
  const [cart, setCart] = useState(() => load('hmd-cart', {}));
  const [couponCode, setCouponCode] = useState(() => load('hmd-coupon', ''));
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [view, setView] = useState('menu'); // menu | checkout | success
  const [lastOrder, setLastOrder] = useState(null);
  const [activeCat, setActiveCat] = useState(CATEGORIES[0].id);
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('hmd-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('hmd-coupon', JSON.stringify(couponCode)), [couponCode]);

  const lines = useMemo(() => Object.values(cart), [cart]);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const bill = computeBill(lines, couponCode);

  const add = (item, size) => {
    const key = size ? lineKey(item.id, size.label) : item.key;
    setCart((c) => {
      const prev = c[key];
      const line = prev
        ? { ...prev, qty: prev.qty + 1 }
        : { key, id: item.id, name: item.name, size: size.label, price: size.price, veg: item.veg, category: item.category, qty: 1 };
      return { ...c, [key]: line };
    });
  };
  const remove = (item, size) => {
    const key = size ? lineKey(item.id, size.label) : item.key;
    setCart((c) => {
      const prev = c[key];
      if (!prev) return c;
      const next = { ...c };
      if (prev.qty <= 1) delete next[key]; else next[key] = { ...prev, qty: prev.qty - 1 };
      return next;
    });
  };

  const applyCoupon = (code) => {
    setCouponCode(code);
    if (code) { setToast(`Coupon ${code} selected. It applies once your cart meets the offer.`); setTimeout(() => setToast(''), 2800); }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU.filter((m) => (!vegOnly || m.veg) && (!q || m.name.toLowerCase().includes(q) || m.desc?.toLowerCase().includes(q)));
  }, [query, vegOnly]);

  // highlight the category currently in view
  useEffect(() => {
    if (view !== 'menu') return;
    const els = document.querySelectorAll('.menu-section');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveCat(e.target.dataset.cat)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view, filtered]);

  if (view === 'success' && lastOrder) {
    return <OrderSuccess order={lastOrder} onDone={() => { setView('menu'); window.scrollTo(0, 0); }} />;
  }

  if (view === 'checkout') {
    return (
      <Checkout
        lines={lines}
        couponCode={couponCode}
        onBack={() => setView('menu')}
        onSuccess={(order) => { setLastOrder(order); setCart({}); setCouponCode(''); setView('success'); window.scrollTo(0, 0); }}
      />
    );
  }

  return (
    <>
      <Header query={query} onQuery={setQuery} cartCount={count} onCartOpen={() => setCartOpen(true)} />
      <RestaurantHero />
      <OffersStrip appliedCode={couponCode} onApply={applyCoupon} />
      <CategoryNav categories={CATEGORIES} activeId={activeCat} vegOnly={vegOnly} onVegToggle={setVegOnly} />

      <main className="container menu">
        {filtered.length === 0 && <p className="empty-search">No dishes match "{query}". Try "biryani" or "paneer".</p>}
        {CATEGORIES.map((c) => (
          <MenuSection
            key={c.id}
            category={c}
            items={filtered.filter((m) => m.category === c.id)}
            cart={cart}
            onAdd={add}
            onRemove={remove}
          />
        ))}
      </main>

      <footer className="footer">
        <div className="container">
          <strong>Halli Mane Dhaba</strong> · Authentic Family Restaurant & Dhaba · All prices in INR, inclusive of applicable taxes at billing.
        </div>
      </footer>

      {count > 0 && !cartOpen && (
        <button className="cart-bar" onClick={() => setCartOpen(true)}>
          <span>{count} item{count > 1 ? 's' : ''} · {inr(bill.total)}</span>
          <strong>View cart →</strong>
        </button>
      )}
      {toast && <div className="toast">{toast}</div>}

      <CartDrawer
        open={cartOpen}
        lines={lines}
        couponCode={couponCode}
        onCoupon={applyCoupon}
        onAdd={(l) => add(l, { label: l.size, price: l.price })}
        onRemove={(l) => remove(l, { label: l.size, price: l.price })}
        onClose={() => setCartOpen(false)}
        onCheckout={() => { setCartOpen(false); setView('checkout'); window.scrollTo(0, 0); }}
      />
    </>
  );
}
