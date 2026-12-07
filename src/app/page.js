'use client';

import { useEffect, useMemo, useState } from 'react';
import HeroProduct, { COLORWAYS } from '@/components/HeroProduct';
import {
  PRODUCTS,
  Header,
  ProductGrid,
  Benefits,
  CartDrawer,
  AccountView,
  AdminView,
} from '@/components/ShopPanels';

const STORAGE_KEY = 'shopmate-demo-v2';

export default function Home() {
  const [view, setView] = useState('store');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [colorIndex, setColorIndex] = useState(0);
  const [stock, setStock] = useState({});
  const [api, setApi] = useState({ database: 'checking', hint: '', apiKey: false });
  const [customer, setCustomer] = useState({ name: '', email: '', address: '' });

  useEffect(() => {
    document.title = 'ShopMate';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setCart(data.cart || []);
        setWishlist(data.wishlist || []);
        setOrders(data.orders || []);
        setCustomer(data.customer || { name: '', email: '', address: '' });
      }
    } catch (loadError) {
      console.error('Could not load saved shop data', loadError);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist, orders, customer }));
  }, [cart, wishlist, orders, customer, ready]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function loadApi() {
    try {
      const res = await fetch('/api/store');
      const data = await res.json();
      if (data.products) {
        setStock(Object.fromEntries(data.products.map((item) => [item.id, item.stock])));
      }
      setApi({
        database: data.database || 'memory',
        hint: data.hint || '',
        apiKey: Boolean(data.apiKey),
      });
    } catch (loadError) {
      setApi({ database: 'offline', hint: 'The store API is not reachable yet.', apiKey: false });
    }
  }

  useEffect(() => {
    loadApi();
  }, []);

  const liveProducts = useMemo(
    () => PRODUCTS.map((product) => ({ ...product, stock: stock[product.id] ?? product.stock })),
    [stock]
  );

  const filtered = useMemo(() => {
    const result = liveProducts.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const query = search.toLowerCase();
      const matchesSearch = product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
    if (sort === 'low') result.sort((a, b) => a.price - b.price);
    if (sort === 'high') result.sort((a, b) => b.price - a.price);
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [liveProducts, category, search, sort]);

  const lines = cart.map((item) => {
    const product = liveProducts.find((entry) => entry.id === item.id);
    return product ? { ...product, qty: item.qty } : null;
  }).filter(Boolean);

  const cartCount = cart.reduce((total, item) => total + item.qty, 0);
  const hero = liveProducts.find((product) => product.id === 1) || liveProducts[0];

  function addToCart(product) {
    const current = liveProducts.find((entry) => entry.id === product.id);
    if (!current || current.stock < 1) {
      setToast('That piece is out of stock');
      return;
    }
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        return items.map((item) => item.id === product.id ? { ...item, qty: Math.min(item.qty + 1, current.stock) } : item);
      }
      return [...items, { id: product.id, qty: 1 }];
    });
    setCartOpen(true);
    setToast('Added to your cart');
  }

  function updateQuantity(id, change) {
    const product = liveProducts.find((entry) => entry.id === id);
    setCart((items) => items.map((item) => {
      if (item.id !== id) return item;
      const next = item.qty + change;
      if (next < 1) return item;
      return { ...item, qty: Math.min(next, product ? product.stock : next) };
    }).filter((item) => change === -1 ? item.qty + (item.id === id ? 0 : 0) > 0 || item.id !== id : true));
    if (change < 0) {
      setCart((items) => items.flatMap((item) => {
        if (item.id !== id) return [item];
        const next = item.qty + change;
        return next < 1 ? [] : [{ ...item, qty: next }];
      }));
    }
  }

  function removeFromCart(id) {
    setCart((items) => items.filter((item) => item.id !== id));
  }

  function toggleWishlist(id) {
    setWishlist((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError('');
    if (!lines.length) return;
    setBusy(true);
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'checkout',
          customer,
          heroColor: COLORWAYS[colorIndex].name,
          items: lines.map((line) => ({ id: line.id, quantity: line.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed');
      setOrders((current) => [{
        id: data.order.id,
        date: new Date().toLocaleDateString(),
        items: lines.map((line) => ({ id: line.id, qty: line.qty })),
        total: data.order.total,
        status: 'Processing',
        heroColor: COLORWAYS[colorIndex].name,
        customer: { ...customer },
      }, ...current]);
      if (data.products) setStock(Object.fromEntries(data.products.map((item) => [item.id, item.stock])));
      setCart([]);
      setCartOpen(false);
      setView('account');
      setToast('Order saved through the API');
    } catch (orderError) {
      setError(orderError.message || 'Could not reach the API');
    } finally {
      setBusy(false);
    }
  }

  async function restock(id, nextStock) {
    setBusy(true);
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restock', id, stock: nextStock }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update stock');
      if (data.products) setStock(Object.fromEntries(data.products.map((item) => [item.id, item.stock])));
      setToast('Stock saved');
    } catch (stockError) {
      setToast(stockError.message || 'Could not update stock');
    } finally {
      setBusy(false);
    }
  }

  async function resetDemo() {
    if (!window.confirm('Reset ShopMate demo data?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setCustomer({ name: '', email: '', address: '' });
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    }).catch(() => null);
    await loadApi();
    setToast('Demo data has been reset');
  }

  return (
    <div className='min-h-screen bg-[#fff7ed] text-stone-900'>
      <Header view={view} setView={setView} cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />
      <main className='mx-auto max-w-7xl px-5 py-8 lg:px-8'>
        {view === 'store' && (
          <>
            <HeroProduct
              product={hero}
              colorIndex={colorIndex}
              onCycle={() => setColorIndex((index) => (index + 1) % COLORWAYS.length)}
              onPick={setColorIndex}
              onAdd={() => hero && addToCart(hero)}
            />
            <Benefits />
            <ProductGrid
              products={filtered}
              category={category}
              setCategory={setCategory}
              search={search}
              setSearch={setSearch}
              sort={sort}
              setSort={setSort}
              wishlist={wishlist}
              onWish={toggleWishlist}
              onAdd={addToCart}
              onAccount={() => setView('account')}
            />
          </>
        )}
        {view === 'account' && (
          <AccountView
            customer={customer}
            setCustomer={setCustomer}
            orders={orders}
            wishlist={wishlist}
            products={liveProducts}
            onAdd={addToCart}
            onWish={toggleWishlist}
            onShop={() => setView('store')}
          />
        )}
        {view === 'admin' && (
          <AdminView
            products={liveProducts}
            orders={orders}
            wishlist={wishlist}
            api={api}
            onRestock={restock}
            onReset={resetDemo}
            busy={busy}
          />
        )}
      </main>
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={lines}
        customer={customer}
        setCustomer={setCustomer}
        onQty={updateQuantity}
        onRemove={removeFromCart}
        onCheckout={placeOrder}
        busy={busy}
        error={error}
      />
      {toast && (
        <div className='fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#9a3412] px-4 py-2 text-sm font-bold text-white shadow-lg'>
          {toast}
        </div>
      )}
    </div>
  );
}
