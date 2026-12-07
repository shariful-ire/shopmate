'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import HeroProduct from '../components/HeroProduct';
import ProductCatalog from '../components/ProductCatalog';
import CartDrawer from '../components/CartDrawer';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/api/products', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load products.');
        return data.products || [];
      })
      .then((list) => {
        if (!active) return;
        setProducts(list);
        setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const heroProduct = products.find((item) => item.name.indexOf('AuraBeat') === 0) || null;
  const cartLines = useMemo(
    () => products.filter((product) => cart[product.id] > 0).map((product) => ({
      ...product,
      quantity: cart[product.id],
    })),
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

  async function placeOrder(details) {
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
      <Header cartCount={cartCount} onCartClick={() => setCartOpen(true)} />
      <main>
        <HeroProduct product={heroProduct} onAdd={addToCart} />
        <section id="shop" className="section">
          <div className="container">
            {status === 'loading' && <p className="notice">Loading products...</p>}
            {status === 'error' && <p className="notice notice-error">{loadError}</p>}
            {status === 'ready' && products.length === 0 && (
              <p className="notice">No products yet. Run npm run db:seed, then refresh.</p>
            )}
            {status === 'ready' && products.length > 0 && (
              <ProductCatalog products={products} cart={cart} onAdd={addToCart} />
            )}
          </div>
        </section>
        <section id="studio" className="section studio">
          <div className="container">
            <h2>How this shop is wired</h2>
            <div className="steps">
              <article>
                <span>01</span>
                <h3>Storefront</h3>
                <p>React components in src/components. The hero changes colour on every click.</p>
              </article>
              <article>
                <span>02</span>
                <h3>API</h3>
                <p>/api/products and /api/orders check stock on the server, not in the browser.</p>
              </article>
              <article>
                <span>03</span>
                <h3>Database</h3>
                <p>PostgreSQL through Prisma. Add DATABASE_URL in .env, then push the schema.</p>
              </article>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">ShopMate · React storefront · Next.js API · PostgreSQL</footer>
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={cartLines}
        total={cartTotal}
        onChangeQuantity={changeQuantity}
        onPlaceOrder={placeOrder}
      />
    </>
  );
}
