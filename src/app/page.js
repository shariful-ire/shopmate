'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import HeroProduct from '../components/HeroProduct';
import ProductCatalog from '../components/ProductCatalog';
import CartDrawer from '../components/CartDrawer';
import TrackOrderDialog from '../components/TrackOrderDialog';
import AboutProfile from '../components/AboutProfile';
import FooterYear from '../components/FooterYear';
import {
  getActiveDemoUser,
  placeDemoOrder,
  readCart,
  readDemoRole,
  readDemoState,
  subscribeDemoState,
  writeCart,
} from '../lib/demo-store';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [loadHint, setLoadHint] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [cart, setCart] = useState({});
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState('');
  const [roleId, setRoleId] = useState('jane');
  const [activeUser, setActiveUser] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const syncDemo = () => {
      const state = readDemoState();
      const role = readDemoRole();
      setRoleId(role);
      setActiveUser(getActiveDemoUser(state, role));
      return state;
    };
    syncDemo();

    fetch('/api/products', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load products.');
        return data;
      })
      .then((data) => {
        if (!active) return;
        const isDemo = Boolean(data.demoMode);
        setDemoMode(isDemo);
        const list = isDemo
          ? readDemoState().products.filter((product) => product.isActive !== false)
          : data.products || [];
        setProducts(list);
        try {
          const stored = readCart();
          const next = {};
          list.forEach((product) => {
            const quantity = Number(stored[product.id]);
            if (Number.isInteger(quantity) && quantity > 0 && product.stock > 0) {
              next[product.id] = Math.min(quantity, product.stock);
            }
          });
          setCart(next);
          setCartHydrated(true);
        } catch {
          writeCart({});
        }
        setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        setLoadHint('Set DATABASE_URL in .env, then run npm run db:push and npm run db:seed.');
        setStatus('error');
      });

    const unsubscribe = subscribeDemoState(() => {
      const state = syncDemo();
      setDemoMode((currentDemo) => {
        if (currentDemo) {
          setProducts(state.products.filter((product) => product.isActive !== false));
        }
        return currentDemo;
      });
      const nextCart = readCart();
      const nextSerialized = JSON.stringify(nextCart);
      setCart((previous) =>
        JSON.stringify(previous) === nextSerialized ? previous : nextCart
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!cartHydrated) return;
    writeCart(cart);
  }, [cart, cartHydrated]);

  const heroProduct = products.find((item) => item.name.indexOf('AuraBeat') === 0) || null;
  const cartLines = useMemo(
    () => products.filter((product) => cart[product.id] > 0).map((product) => ({
      ...product,
      quantity: Math.min(cart[product.id], product.stock),
    })).filter((line) => line.quantity > 0),
    [products, cart]
  );
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartLines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  function addToCart(product) {
    setCart((previous) => {
      const current = previous[product.id] || 0;
      if (current >= product.stock) return previous;
      return { ...previous, [product.id]: current + 1 };
    });
    setCartOpen(true);
  }

  function changeQuantity(productId, delta) {
    setCart((previous) => {
      const product = products.find((item) => item.id === productId);
      const limit = product ? product.stock : 0;
      const quantity = Math.min((previous[productId] || 0) + delta, limit);
      const next = { ...previous };
      if (quantity <= 0) delete next[productId];
      else next[productId] = quantity;
      return next;
    });
  }

  function openTrackOrder(orderId = '') {
    setTrackOrderId(orderId ? String(orderId) : '');
    setTrackOpen(true);
  }

  async function placeOrder(details) {
    if (demoMode) {
      const order = placeDemoOrder({
        customer: details.customer,
        phone: details.phone,
        address: details.address,
        cartLines,
        roleId,
      });
      setCart({});
      setProducts(readDemoState().products.filter((product) => product.isActive !== false));
      return order;
    }

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: details.customer,
        phone: details.phone,
        address: details.address,
        items: cartLines.map((line) => ({ productId: line.id, quantity: line.quantity })),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Could not place the order.');
    }
    setCart({});
    setReloadKey((key) => key + 1);
    return data.order;
  }

  return (
    <>
      <Header
        active="catalog"
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        onTrackOrder={() => openTrackOrder('')}
      />
      <main>
        <HeroProduct product={heroProduct} onAdd={addToCart} />
        <section id="shop" className="section">
          <div className="container">
            {status === 'loading' && <p className="notice">Loading products...</p>}
            {status === 'error' && <div className="notice notice-error"><strong>Products could not load.</strong><p>{loadError}</p><p>{loadHint}</p><button className="btn btn-primary btn-sm" type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div>}
            {status === 'ready' && products.length === 0 && (
              <p className="notice">No products yet. Run npm run db:seed, then refresh.</p>
            )}
            {status === 'ready' && products.length > 0 && (
              <>
                {demoMode && (
                  <p className="notice demo-notice">
                    Interactive demo mode: browse products, place orders, track order IDs, request returns as <strong>Jane (Customer)</strong>, and manage inventory/orders as <strong>Alex (Staff Admin)</strong>.
                  </p>
                )}
                <ProductCatalog products={products} cart={cart} onAdd={addToCart} />
              </>
            )}
          </div>
        </section>
        <section id="studio" className="section studio">
          <div className="container">
            <h2>How it works</h2>
            <div className="steps">
              <article>
                <span>01</span>
                <h3>Curated essentials</h3>
                <p>Explore thoughtfully designed audio, home, and everyday carry pieces picked for daily life.</p>
              </article>
              <article>
                <span>02</span>
                <h3>Simple checkout</h3>
                <p>Add your favorites to your bag, review live availability, and place orders in just a few clicks.</p>
              </article>
              <article>
                <span>03</span>
                <h3>Dedicated support</h3>
                <p>Track orders from your account anytime, or ask our assistant for quick product recommendations.</p>
              </article>
            </div>
          </div>
        </section>
        <AboutProfile />
      </main>
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <a className="footer-brand" href="#top"><span className="brand-mark">S</span><span>Shopmate</span></a>
            <p>Thoughtful everyday pieces for your desk, your home and your next good idea.</p>
            <div className="footer-socials" aria-label="Social links"><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">ig</a><a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">f</a><a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">𝕏</a></div>
          </div>
          <div className="footer-links"><div><h3>Shop</h3><a href="#shop">All products</a><a href="#shop">New arrivals</a><a href="#shop">Best sellers</a></div><div><h3>Help</h3><a href="/account">My account</a><a href="/login">Sign in</a><a href="mailto:hello@shopmate.local">Contact us</a></div><div><h3>About</h3><a href="#about">Our story</a><a href="#studio">How it works</a><a href="mailto:support@shopmate.local">Support</a></div></div>
          <div className="footer-newsletter"><span className="footer-kicker">Stay in the loop</span><h3>Good things, occasionally.</h3><p>New drops, useful ideas and a little studio news. No clutter.</p><form onSubmit={(event) => event.preventDefault()}><label className="sr-only" htmlFor="footer-email">Email address</label><input id="footer-email" type="email" placeholder="Your email address" required /><button type="submit" aria-label="Subscribe">→</button></form></div>
        </div>
        <div className="footer-bottom"><span>© <FooterYear /> Shopmate. Made for everyday living.</span><span><a href="mailto:hello@shopmate.local">hello@shopmate.local</a><span className="footer-dot">·</span> Demo store</span></div>
      </footer>
      <TrackOrderDialog
        open={trackOpen}
        initialOrderId={trackOrderId}
        onClose={() => setTrackOpen(false)}
      />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={cartLines}
        total={cartTotal}
        onChangeQuantity={changeQuantity}
        onPlaceOrder={placeOrder}
        onTrackOrder={openTrackOrder}
        defaultCustomer={activeUser?.name || ''}
        defaultPhone={activeUser?.phone || ''}
        demoMode={demoMode}
      />
    </>
  );
}
