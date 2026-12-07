'use client';

import {
  Search, ShoppingBag, Heart, Plus, Minus, ArrowRight, Star,
  Package, Truck, ShieldCheck, LayoutDashboard, UserRound, Store,
  Trash2, CheckCircle2, ShoppingCart, TrendingUp, Boxes,
  SlidersHorizontal, CreditCard, Headphones, X,
} from 'lucide-react';

export const PRODUCTS = [
  { id: 1, name: 'Wireless Headphones Pro', category: 'Electronics', price: 3490, oldPrice: 4290, rating: 4.9, reviews: 128, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700', stock: 24 },
  { id: 2, name: 'Minimal Smart Watch', category: 'Electronics', price: 5290, oldPrice: 5990, rating: 4.8, reviews: 96, tag: 'Popular', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700', stock: 18 },
  { id: 3, name: 'Everyday Backpack', category: 'Lifestyle', price: 1890, oldPrice: 2390, rating: 4.7, reviews: 74, tag: 'Sale', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700', stock: 32 },
  { id: 4, name: 'Premium Running Shoes', category: 'Fashion', price: 4290, oldPrice: 4990, rating: 4.9, reviews: 203, tag: 'Trending', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700', stock: 15 },
  { id: 5, name: 'Modern Desk Lamp', category: 'Home', price: 1590, oldPrice: 1990, rating: 4.6, reviews: 52, tag: 'New', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700', stock: 40 },
  { id: 6, name: 'Classic Camera', category: 'Electronics', price: 8990, oldPrice: 9990, rating: 4.8, reviews: 61, tag: 'Premium', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700', stock: 8 },
  { id: 7, name: 'Ceramic Coffee Set', category: 'Home', price: 1290, oldPrice: 1590, rating: 4.7, reviews: 43, tag: 'New', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700', stock: 27 },
  { id: 8, name: 'Everyday Sunglasses', category: 'Fashion', price: 990, oldPrice: 1290, rating: 4.5, reviews: 89, tag: 'Sale', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700', stock: 21 },
];

export const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Lifestyle', 'Home'];

export function money(amount) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
}

const NAV = [
  { id: 'store', label: 'Store', icon: Store },
  { id: 'account', label: 'My Account', icon: UserRound },
  { id: 'admin', label: 'Admin Portal', icon: LayoutDashboard },
];

export function Header({ view, setView, cartCount, onOpenCart }) {
  return (
    <header className='sticky top-0 z-40 border-b border-orange-100 bg-[#fff7ed]/90 backdrop-blur-xl'>
      <div className='bg-[#9a3412] px-4 py-2 text-center text-xs font-medium text-orange-50'>
        Free delivery on selected orders. Click the hero headphones to change color.
      </div>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8'>
        <button type='button' onClick={() => setView('store')} className='flex items-center gap-2.5'>
          <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-lg shadow-orange-200'>
            <ShoppingBag size={21} />
          </div>
          <div className='text-left'>
            <div className='text-xl font-black tracking-tight'>ShopMate<span className='text-orange-600'>.</span></div>
            <div className='text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400'>Komola atelier</div>
          </div>
        </button>
        <nav className='hidden items-center gap-1 md:flex'>
          {NAV.map((item) => (
            <button key={item.id} type='button' onClick={() => setView(item.id)} className={'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ' + (view === item.id ? 'bg-orange-50 text-orange-700' : 'text-stone-500 hover:bg-orange-50')}>
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </nav>
        <button type='button' onClick={onOpenCart} className='relative flex h-11 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white transition hover:bg-orange-700'>
          <ShoppingCart size={17} />
          <span className='hidden sm:inline'>Cart</span>
          <span className='flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9a3412] px-1 text-[10px]'>{cartCount}</span>
        </button>
      </div>
      <div className='flex gap-2 overflow-x-auto border-t border-orange-100 px-5 py-2 md:hidden'>
        {NAV.map((item) => (
          <button key={item.id} type='button' onClick={() => setView(item.id)} className={'whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ' + (view === item.id ? 'bg-orange-600 text-white' : 'bg-orange-50 text-stone-600')}>
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
}

export function ProductGrid({ products, category, setCategory, search, setSearch, sort, setSort, wishlist, onWish, onAdd, onAccount }) {
  return (
    <section id='products' className='scroll-mt-28 pt-10'>
      <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
        <div>
          <div className='text-xs font-black uppercase tracking-[0.2em] text-orange-600'>Curated for you</div>
          <h2 className='mt-2 text-3xl font-black tracking-tight sm:text-4xl'>Explore products<span className='text-orange-600'>.</span></h2>
        </div>
        <div className='flex flex-col gap-2 sm:flex-row'>
          <div className='relative'>
            <Search size={17} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400' />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search products...' className='h-11 w-full rounded-xl border border-orange-100 bg-white pl-10 pr-4 text-sm outline-none focus:border-orange-400 sm:w-56' />
          </div>
          <div className='relative'>
            <SlidersHorizontal size={15} className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400' />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className='h-11 w-full appearance-none rounded-xl border border-orange-100 bg-white pl-9 pr-8 text-sm font-medium outline-none sm:w-44'>
              <option value='featured'>Featured</option>
              <option value='low'>Price: Low to High</option>
              <option value='high'>Price: High to Low</option>
              <option value='rating'>Top Rated</option>
            </select>
          </div>
        </div>
      </div>
      <div className='mt-7 flex gap-2 overflow-x-auto pb-2'>
        {CATEGORIES.map((item) => (
          <button key={item} type='button' onClick={() => setCategory(item)} className={'whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-bold ' + (category === item ? 'bg-orange-600 text-white' : 'border border-orange-100 bg-white text-stone-600')}>
            {item}
          </button>
        ))}
      </div>
      <div className='mt-4 flex items-center justify-between'>
        <p className='text-xs font-semibold text-stone-500'>Showing {products.length} products</p>
        <button type='button' onClick={onAccount} className='flex items-center gap-1 text-xs font-bold text-orange-700'>My wishlist <Heart size={14} /></button>
      </div>
      <div className='mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'>
        {products.map((product) => (
          <article key={product.id} className='group overflow-hidden rounded-2xl border border-orange-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100'>
            <div className='relative h-56 overflow-hidden bg-orange-50'>
              <img src={product.image} alt={product.name} className='h-full w-full object-cover transition duration-500 group-hover:scale-105' />
              <span className='absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-stone-700'>{product.tag}</span>
              <button type='button' onClick={() => onWish(product.id)} className={'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full ' + (wishlist.includes(product.id) ? 'bg-rose-500 text-white' : 'bg-white text-stone-600')} aria-label='Toggle wishlist'>
                <Heart size={17} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <div className='p-4'>
              <div className='text-[10px] font-bold uppercase tracking-wider text-orange-600'>{product.category}</div>
              <h3 className='mt-2 min-h-10 text-sm font-extrabold leading-5'>{product.name}</h3>
              <div className='mt-2 flex items-center gap-1.5'>
                <Star size={13} className='fill-amber-400 text-amber-400' />
                <span className='text-xs font-bold'>{product.rating}</span>
                <span className='text-[10px] text-stone-400'>({product.reviews})</span>
              </div>
              <div className='mt-4 flex items-center justify-between'>
                <div>
                  <div className='text-lg font-black'>{money(product.price)}</div>
                  <div className='text-xs text-stone-400 line-through'>{money(product.oldPrice)}</div>
                </div>
                <button type='button' onClick={() => onAdd(product)} disabled={product.stock < 1} className='flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white transition hover:bg-orange-700 disabled:opacity-40' aria-label='Add to cart'>
                  <Plus size={19} />
                </button>
              </div>
              <p className='mt-2 text-[11px] text-stone-400'>{product.stock > 0 ? product.stock + ' in studio' : 'Out of stock'}</p>
            </div>
          </article>
        ))}
      </div>
      {products.length === 0 && (
        <div className='rounded-2xl border border-dashed border-orange-200 bg-white py-16 text-center'>
          <Search className='mx-auto text-orange-200' size={35} />
          <h3 className='mt-3 font-bold'>No products found</h3>
        </div>
      )}
    </section>
  );
}

export function Benefits() {
  const items = [
    { icon: Truck, title: 'Fast Delivery', text: 'Reliable shipping' },
    { icon: ShieldCheck, title: 'Secure Shopping', text: 'Protected experience' },
    { icon: CreditCard, title: 'Easy Checkout', text: 'API records the order' },
    { icon: Headphones, title: 'Recolor the hero', text: 'Every click, a new finish' },
  ];
  return (
    <section className='my-8 grid grid-cols-2 gap-3 lg:grid-cols-4'>
      {items.map((item) => (
        <div key={item.title} className='flex items-center gap-3 rounded-2xl border border-orange-100 bg-white p-4'>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600'><item.icon size={19} /></div>
          <div>
            <div className='text-xs font-extrabold sm:text-sm'>{item.title}</div>
            <div className='mt-1 text-[10px] text-stone-400 sm:text-xs'>{item.text}</div>
          </div>
        </div>
      ))}
    </section>
  );
}

export function CartDrawer({ open, onClose, lines, customer, setCustomer, onQty, onRemove, onCheckout, busy, error }) {
  if (!open) return null;
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  return (
    <div className='fixed inset-0 z-50'>
      <button type='button' className='absolute inset-0 bg-stone-900/35' aria-label='Close cart' onClick={onClose} />
      <aside className='absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#fffaf5] p-5 shadow-2xl'>
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-black'>Your bag</h2>
          <button type='button' onClick={onClose} aria-label='Close'><X size={18} /></button>
        </div>
        <div className='mt-4 flex-1 space-y-3 overflow-auto'>
          {lines.length === 0 && <p className='rounded-xl bg-orange-50 p-4 text-sm text-stone-500'>Your bag is empty.</p>}
          {lines.map((line) => (
            <div key={line.id} className='flex gap-3 rounded-xl bg-white p-3'>
              <img src={line.image} alt='' className='h-16 w-16 rounded-lg object-cover' />
              <div className='min-w-0 flex-1'>
                <div className='truncate text-sm font-bold'>{line.name}</div>
                <div className='text-sm font-black text-orange-700'>{money(line.price)}</div>
                <div className='mt-2 flex items-center gap-2'>
                  <button type='button' onClick={() => onQty(line.id, -1)} className='rounded-lg border border-orange-100 p-1'><Minus size={14} /></button>
                  <span className='text-sm font-bold'>{line.qty}</span>
                  <button type='button' onClick={() => onQty(line.id, 1)} className='rounded-lg border border-orange-100 p-1'><Plus size={14} /></button>
                  <button type='button' onClick={() => onRemove(line.id)} className='ml-auto text-stone-400' aria-label='Remove'><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={onCheckout} className='mt-4 space-y-2 border-t border-orange-100 pt-4'>
          <div className='flex items-center justify-between text-sm font-black'><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder='Full name' className='h-11 w-full rounded-xl border border-orange-100 px-3 text-sm' />
          <input required type='email' value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} placeholder='Email' className='h-11 w-full rounded-xl border border-orange-100 px-3 text-sm' />
          <textarea value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder='Delivery address' rows={2} className='w-full rounded-xl border border-orange-100 p-3 text-sm' />
          {error && <p className='text-xs font-semibold text-rose-600'>{error}</p>}
          <p className='text-[11px] text-stone-400'>Demo checkout does not charge a card. The API records the order and reduces stock.</p>
          <button type='submit' disabled={busy || lines.length === 0} className='flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-extrabold text-white disabled:opacity-50'>
            {busy ? 'Saving...' : 'Place order'} <ArrowRight size={16} />
          </button>
        </form>
      </aside>
    </div>
  );
}

export function AccountView({ customer, setCustomer, orders, wishlist, products, onAdd, onWish, onShop }) {
  const saved = products.filter((product) => wishlist.includes(product.id));
  return (
    <section>
      <div className='text-xs font-black uppercase tracking-[0.2em] text-orange-600'>Customer portal</div>
      <h1 className='mt-2 text-3xl font-black'>Your account<span className='text-orange-600'>.</span></h1>
      <div className='mt-6 grid gap-5 lg:grid-cols-3'>
        <div className='rounded-2xl bg-[#9a3412] p-6 text-white'>
          <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-xl font-black'>{customer.name ? customer.name[0].toUpperCase() : 'G'}</div>
          <h2 className='mt-5 text-xl font-black'>{customer.name || 'Guest Customer'}</h2>
          <p className='mt-1 text-sm text-orange-100'>{customer.email || 'Guest account'}</p>
          <button type='button' onClick={onShop} className='mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold'>Continue shopping <ArrowRight size={16} /></button>
        </div>
        <div className='rounded-2xl border border-orange-100 bg-white p-6 lg:col-span-2'>
          <h2 className='text-lg font-black'>Customer information</h2>
          <div className='mt-5 grid gap-4 sm:grid-cols-2'>
            <input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder='Full name' className='h-11 rounded-xl border border-orange-100 px-3 text-sm' />
            <input type='email' value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} placeholder='Email' className='h-11 rounded-xl border border-orange-100 px-3 text-sm' />
            <textarea value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder='Delivery address' rows={3} className='rounded-xl border border-orange-100 p-3 text-sm sm:col-span-2' />
          </div>
          <div className='mt-4 flex items-center gap-2 text-xs text-emerald-700'><CheckCircle2 size={15} /> Profile stays in this browser. Orders also go to /api/store.</div>
        </div>
      </div>
      <div className='mt-8 rounded-2xl border border-orange-100 bg-white p-6'>
        <h2 className='text-lg font-black'>My wishlist</h2>
        {saved.length === 0 ? <p className='mt-4 text-sm text-stone-500'>Your wishlist is empty.</p> : (
          <div className='mt-4 grid gap-3 sm:grid-cols-2'>
            {saved.map((product) => (
              <div key={product.id} className='flex items-center gap-3 rounded-xl border border-orange-50 p-3'>
                <img src={product.image} alt='' className='h-14 w-14 rounded-lg object-cover' />
                <div className='min-w-0 flex-1'>
                  <div className='truncate text-sm font-bold'>{product.name}</div>
                  <button type='button' onClick={() => onAdd(product)} className='text-xs font-bold text-orange-700'>Add to cart</button>
                </div>
                <button type='button' onClick={() => onWish(product.id)} aria-label='Remove from wishlist'><X size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className='mt-8 rounded-2xl border border-orange-100 bg-white p-6'>
        <h2 className='text-lg font-black'>Order history</h2>
        {orders.length === 0 ? <p className='mt-4 text-sm text-stone-500'>No orders yet.</p> : (
          <div className='mt-4 space-y-3'>
            {orders.map((order) => (
              <div key={order.id} className='flex items-center justify-between rounded-xl border border-orange-50 p-4'>
                <div>
                  <div className='text-sm font-black'>{order.id}</div>
                  <div className='text-xs text-stone-500'>{order.date}{order.heroColor ? ' · ' + order.heroColor : ''}</div>
                </div>
                <div className='text-sm font-black'>{money(order.total)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function AdminView({ products, orders, wishlist, api, onRestock, onReset, busy }) {
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const metrics = [
    { label: 'Products', value: products.length, icon: Boxes },
    { label: 'Orders', value: orders.length, icon: ShoppingBag },
    { label: 'Wishlist', value: wishlist.length, icon: Heart },
    { label: 'Revenue', value: money(revenue), icon: TrendingUp },
  ];
  return (
    <section>
      <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
        <div>
          <div className='text-xs font-black uppercase tracking-[0.2em] text-orange-600'>Company portal</div>
          <h1 className='mt-2 text-3xl font-black'>Admin dashboard<span className='text-orange-600'>.</span></h1>
        </div>
        <button type='button' onClick={onReset} className='w-fit rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-orange-800'>Reset demo data</button>
      </div>
      <p className='mt-4 rounded-2xl border border-orange-100 bg-white p-4 text-sm text-stone-600'>
        Inventory source: {api.database || 'checking'}. {api.hint || 'Loading the API...'}
        {api.apiKey ? ' SHOPMATE_API_KEY is set.' : ' SHOPMATE_API_KEY is not set yet.'}
      </p>
      <div className='mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4'>
        {metrics.map((metric) => (
          <div key={metric.label} className='rounded-2xl border border-orange-100 bg-white p-5'>
            <div className='flex items-center justify-between text-xs text-stone-500'><span>{metric.label}</span><metric.icon size={16} className='text-orange-600' /></div>
            <div className='mt-3 text-2xl font-black'>{metric.value}</div>
          </div>
        ))}
      </div>
      <div className='mt-8 overflow-hidden rounded-2xl border border-orange-100 bg-white'>
        <div className='border-b border-orange-50 p-5'>
          <h2 className='font-black'>Product inventory</h2>
          <p className='mt-1 text-xs text-stone-500'>Stock updates go through /api/store.</p>
        </div>
        <div className='divide-y divide-orange-50'>
          {products.map((product) => (
            <form key={product.id} className='flex flex-wrap items-center gap-3 p-4' onSubmit={(event) => { event.preventDefault(); const input = event.currentTarget.elements.namedItem('stock'); onRestock(product.id, Number(input.value)); }}>
              <img src={product.image} alt='' className='h-12 w-12 rounded-lg object-cover' />
              <div className='min-w-40 flex-1'>
                <div className='text-sm font-bold'>{product.name}</div>
                <div className='text-xs text-stone-400'>{product.category}</div>
              </div>
              <input name='stock' type='number' min='0' max='999' defaultValue={product.stock} className='h-10 w-24 rounded-xl border border-orange-100 px-3 text-sm' />
              <button type='submit' disabled={busy} className='rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50'>Save stock</button>
            </form>
          ))}
        </div>
      </div>
      <div className='mt-6 flex items-center gap-2 text-xs text-stone-400'><Package size={14} /> Payment is not connected. This desk only updates stock and orders.</div>
    </section>
  );
}
