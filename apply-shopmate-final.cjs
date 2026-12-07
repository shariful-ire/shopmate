/**
 * ShopMate final installer
 *
 * This file is the full 3-tier app, packed so you can download one file
 * and write every source file into your local repo.
 *
 * 1. Save this file inside the shopmate folder (next to package.json).
 * 2. Run: node apply-shopmate-final.cjs
 * 3. Follow the commands it prints.
 *
 * It backs up any file it replaces into .shopmate-backup/
 * It never writes .env and never commits or pushes.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const appDir = path.join(root, 'src', 'app');

if (!fs.existsSync(pkgPath) || !fs.existsSync(appDir)) {
  console.error('');
  console.error('This is not the shopmate folder.');
  console.error('Open the folder that contains package.json and src/app, then run:');
  console.error('  node apply-shopmate-final.cjs');
  console.error('');
  console.error('If you do not have the repo yet:');
  console.error('  git clone https://github.com/shariful-ire/shopmate.git');
  console.error('  cd shopmate');
  console.error('  node apply-shopmate-final.cjs');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, '.shopmate-backup', stamp);
let backedUp = false;

function backup(rel) {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) return;
  const dest = path.join(backupDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  backedUp = true;
  console.log('backed up ' + rel);
}

function retire(rel) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) return;
  backup(rel);
  fs.unlinkSync(full);
  console.log('moved aside ' + rel + ' so it does not clash with the .js app');
}

function write(rel, content) {
  const text = String(content).replace(/^\n/, '').replace(/\s+$/g, '') + '\n';
  const dest = path.join(root, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest)) backup(rel);
  fs.writeFileSync(dest, text, 'utf8');
  console.log('wrote ' + rel);
}

retire('src/app/page.tsx');
retire('src/app/layout.tsx');

write('src/app/layout.js', String.raw`
import './globals.css';

export const metadata = {
  title: 'ShopMate — Komola Atelier',
  description: 'A warm orange shop for audio, home and everyday carry.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,680&family=Outfit:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
`);

write('src/app/globals.css', String.raw`
:root {
  --komola: #f97316;
  --komola-deep: #c2410c;
  --komola-ink: #9a3412;
  --cream: #fff7ed;
  --paper: #fffaf5;
  --ink: #1c1917;
  --muted: #78716c;
  --line: #fed7aa;
  --white: #ffffff;
  --shadow: 0 18px 50px rgba(154, 52, 18, 0.08);
  --radius: 22px;
  --font: Outfit, system-ui, sans-serif;
  --display: Fraunces, Georgia, serif;
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: var(--font);
  color: var(--ink);
  background:
    radial-gradient(900px 480px at 100% -10%, rgba(249, 115, 22, 0.22), transparent 55%),
    radial-gradient(700px 420px at -10% 18%, rgba(251, 146, 60, 0.16), transparent 50%),
    var(--cream);
  line-height: 1.5;
}
body.lock { overflow: hidden; }
::selection { background: #fdba74; color: var(--ink); }
a { color: inherit; text-decoration: none; }
button, input, textarea { font: inherit; }
:focus-visible { outline: 2px solid var(--komola); outline-offset: 2px; }
h1, h2, h3, .brand-name { font-family: var(--display); font-weight: 560; letter-spacing: -0.03em; }
h1 { font-size: clamp(40px, 6vw, 72px); line-height: 0.96; margin: 8px 0 14px; }
h2 { font-size: 32px; margin: 0; }
h3 { margin: 6px 0; font-size: 20px; }
p { margin: 0; }

.container { width: min(1120px, calc(100% - 32px)); margin: 0 auto; }
.topbar {
  background: #9a3412;
  color: #ffedd5;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 16px;
}
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 247, 237, 0.92);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(254, 215, 170, 0.7);
}
.header-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 72px; }
.brand { display: flex; align-items: center; gap: 10px; font-size: 22px; }
.brand-mark {
  width: 36px; height: 36px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--komola); color: white; font-weight: 700;
}
.nav { display: flex; gap: 18px; font-weight: 600; color: var(--komola-ink); }
.cart-button {
  border: 0; cursor: pointer; border-radius: 999px;
  background: var(--ink); color: white;
  padding: 10px 16px; display: flex; align-items: center; gap: 8px; font-weight: 650;
}
.cart-badge {
  min-width: 22px; height: 22px; border-radius: 99px;
  display: grid; place-items: center;
  background: var(--komola); color: white; font-size: 12px;
}

.hero-inner {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 36px;
  align-items: center;
  padding: 34px 0 10px;
}
.eyebrow {
  display: inline-block;
  color: var(--komola-ink);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.lead { color: #44403c; font-size: 18px; max-width: 460px; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0 16px; }
.btn {
  border: 0; cursor: pointer; border-radius: 999px;
  padding: 12px 18px; font-weight: 700; text-decoration: none;
  display: inline-flex; align-items: center; justify-content: center;
  transition: transform 0.2s ease, background 0.2s ease;
}
.btn:hover:not(:disabled) { transform: translateY(-1px); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
.btn-primary { background: var(--komola); color: white; }
.btn-primary:hover:not(:disabled) { background: var(--komola-deep); }
.btn-ghost { background: transparent; color: var(--komola-ink); box-shadow: inset 0 0 0 1.5px #fdba74; }
.btn-sm { padding: 8px 12px; font-size: 14px; }
.swatches { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.swatch {
  width: 22px; height: 22px; border-radius: 50%; border: 2px solid white;
  box-shadow: 0 0 0 1px #fdba74; cursor: pointer; padding: 0;
}
.swatch.active { box-shadow: 0 0 0 2px #9a3412; }
.swatch-name { font-weight: 700; color: var(--komola-ink); margin-left: 4px; }

.hero-stage {
  position: relative;
  width: 100%;
  min-height: 420px;
  border: 0;
  border-radius: 36px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background:
    radial-gradient(circle at 50% 42%, rgba(255,255,255,0.95), rgba(255,237,213,0.55) 46%, rgba(249,115,22,0.22) 72%);
  box-shadow: var(--shadow);
}
.hero-glow {
  position: absolute; width: 190px; height: 190px; border-radius: 50%;
  filter: blur(28px); opacity: 0.45; z-index: 0;
}
.hero-float { position: relative; z-index: 1; animation: floaty 5.5s ease-in-out infinite; }
.headphones { width: min(280px, 78%); height: auto; display: block; animation: pop 0.45s ease; }
.hero-hint { position: relative; z-index: 1; font-size: 13px; font-weight: 700; color: var(--komola-ink); }

.section { padding: 28px 0 10px; }
.catalog-head { display: flex; justify-content: space-between; align-items: end; gap: 16px; }
.search, .field {
  width: 100%;
  border: 1px solid var(--line);
  background: white;
  border-radius: 12px;
  padding: 12px 14px;
  color: var(--ink);
}
.catalog-head .search { max-width: 280px; }
textarea.field { min-height: 88px; resize: vertical; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 20px; }
.chip {
  border: 1px solid var(--line); background: white; color: var(--ink);
  border-radius: 999px; padding: 8px 14px; cursor: pointer; font-weight: 650;
}
.chip.active { background: var(--komola); border-color: var(--komola); color: white; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.card {
  background: white;
  border: 1px solid rgba(254, 215, 170, 0.95);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  animation: rise 0.55s ease both;
  transition: transform 0.2s ease;
}
.card:hover { transform: translateY(-4px); }
.card-art { height: 132px; display: grid; place-items: center; font-size: 52px; }
.card-body { padding: 16px 16px 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.card-category { color: var(--komola-ink); font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.card-body p { color: var(--muted); font-size: 14px; }
.card-foot { display: flex; justify-content: space-between; align-items: end; gap: 10px; margin-top: auto; }
.price { display: block; font-size: 18px; }
.stock { display: block; color: var(--muted); font-size: 12px; font-weight: 600; }
.stock.out { color: #9f1239; }
.meter { height: 4px; background: #ffedd5; border-radius: 99px; overflow: hidden; }
.meter span { display: block; height: 100%; background: var(--komola); }
.notice { padding: 14px 16px; background: white; border-radius: 16px; border: 1px solid var(--line); }
.notice-error { border-color: #fecdd3; background: #fff1f2; color: #9f1239; }

.studio { padding-bottom: 8px; }
.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 16px; }
.steps article { background: white; border: 1px solid var(--line); border-radius: 20px; padding: 18px; }
.steps span { color: var(--komola); font-weight: 800; }
.steps p { color: var(--muted); margin-top: 6px; }

.footer {
  width: min(1120px, calc(100% - 32px));
  margin: 28px auto 40px;
  background: #9a3412;
  color: #ffedd5;
  border-radius: 28px;
  padding: 22px 28px;
}

.backdrop { position: fixed; inset: 0; z-index: 30; border: 0; background: rgba(28, 25, 23, 0.4); }
.drawer {
  position: fixed; top: 0; right: 0; z-index: 40;
  width: min(420px, 100%); height: 100%;
  background: var(--paper); overflow: auto;
  padding: 22px; box-shadow: -20px 0 50px rgba(154, 52, 18, 0.16);
  animation: slide 0.32s ease;
}
.drawer-head, .line, .total-row, .qty { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.drawer-head { margin-bottom: 16px; }
.icon-x { border: 0; background: transparent; color: var(--komola-ink); font-weight: 800; cursor: pointer; }
.line { padding: 12px 0; border-bottom: 1px solid #ffedd5; align-items: flex-start; }
.line-title { font-weight: 700; }
.muted { color: var(--muted); font-size: 13px; }
.qty { margin-top: 8px; }
.qty button {
  width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--line);
  background: white; cursor: pointer; font-weight: 800;
}
.total-row { margin: 16px 0; font-size: 18px; }
.label { display: block; font-size: 13px; font-weight: 700; margin: 12px 0 6px; }
.form-error { color: #9f1239; background: #fff1f2; border-radius: 12px; padding: 10px 12px; margin-bottom: 10px; }
.receipt { background: white; border: 1px solid var(--line); border-radius: 20px; padding: 18px; }
.stack { display: grid; gap: 10px; margin-top: 8px; }

@keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes floaty { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes pop { 0% { transform: scale(0.94) rotate(-3deg); } 60% { transform: scale(1.04) rotate(1deg); } 100% { transform: scale(1) rotate(0); } }
@keyframes slide { from { transform: translateX(28px); opacity: 0.4; } to { transform: none; opacity: 1; } }

@media (max-width: 800px) {
  .hero-inner, .steps { grid-template-columns: 1fr; }
  .nav { display: none; }
  .hero-stage { min-height: 300px; }
  .drawer { width: 100%; }
  .catalog-head { flex-direction: column; align-items: stretch; }
  .catalog-head .search { max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`);

write('src/lib/format.js', String.raw`
export function formatPrice(amount) {
  return '৳' + Number(amount).toLocaleString('en-US');
}
`);

write('src/lib/db.js', String.raw`
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
`);

write('src/components/Header.js', String.raw`
export default function Header({ cartCount, onCartClick }) {
  return (
    <header className="header">
      <div className="topbar">Free delivery over ৳2,500 · Demo checkout does not charge a card</div>
      <div className="container header-inner">
        <a className="brand" href="#top">
          <span className="brand-mark">S</span>
          <span className="brand-name">ShopMate</span>
        </a>
        <nav className="nav">
          <a href="#shop">Shop</a>
          <a href="#studio">How it works</a>
        </nav>
        <button type="button" className="cart-button" onClick={onCartClick} aria-label={'Open bag, ' + cartCount + ' items'}>
          Bag
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
`);

write('src/components/HeroProduct.js', String.raw`
'use client';

import { useState } from 'react';
import { formatPrice } from '../lib/format';

const COLORS = [
  { name: 'Komola', value: '#f97316' },
  { name: 'Rust', value: '#c2410c' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Copper', value: '#b45309' },
  { name: 'Saffron', value: '#ca8a04' },
  { name: 'Coral', value: '#e11d48' },
];

export default function HeroProduct({ product, onAdd }) {
  const [index, setIndex] = useState(0);
  const color = COLORS[index];
  const nextColor = () => setIndex((current) => (current + 1) % COLORS.length);
  const soldOut = product ? product.stock < 1 : true;

  return (
    <section id="top" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">ShopMate Atelier</span>
          <h1>Color you can change with a click.</h1>
          <p className="lead">
            AuraBeat Pro, finished in komola. Click the headphones and the shell
            changes colour every time.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#shop">Shop the collection</a>
            {product && (
              <button type="button" className="btn btn-ghost" disabled={soldOut} onClick={() => onAdd(product)}>
                {soldOut ? 'Sold out' : 'Add this pair · ' + formatPrice(product.price)}
              </button>
            )}
          </div>
          <div className="swatches" role="group" aria-label="Headphone colours">
            {COLORS.map((item, i) => (
              <button
                key={item.value}
                type="button"
                className={i === index ? 'swatch active' : 'swatch'}
                style={{ background: item.value }}
                onClick={() => setIndex(i)}
                aria-label={item.name}
                aria-pressed={i === index}
              />
            ))}
            <span className="swatch-name" aria-live="polite">{color.name}</span>
          </div>
        </div>

        <button type="button" className="hero-stage" onClick={nextColor} aria-label="Change headphone colour">
          <span className="hero-glow" style={{ background: color.value }} />
          <span className="hero-float">
            <svg key={index} className="headphones" viewBox="0 0 240 240" aria-hidden="true">
              <ellipse cx="120" cy="214" rx="70" ry="10" fill="rgba(154,52,18,0.16)" />
              <path d="M48 132 V112 a72 72 0 0 1 144 0 V132" fill="none" stroke={color.value} strokeWidth="16" strokeLinecap="round" />
              <path d="M64 118 c18 -40 40 -58 56 -58" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
              <rect x="28" y="124" width="44" height="72" rx="18" fill={color.value} />
              <rect x="168" y="124" width="44" height="72" rx="18" fill={color.value} />
              <rect x="38" y="138" width="24" height="44" rx="12" fill="#431407" />
              <rect x="178" y="138" width="24" height="44" rx="12" fill="#431407" />
            </svg>
          </span>
          <span className="hero-hint">Click to change colour · {color.name}</span>
        </button>
      </div>
    </section>
  );
}
`);

write('src/components/ProductCatalog.js', String.raw`
'use client';

import { useMemo, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function ProductCatalog({ products, cart, onAdd }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const categories = useMemo(
    () => ['All'].concat(Array.from(new Set(products.map((product) => product.category)))),
    [products]
  );
  const search = query.trim().toLowerCase();
  const visible = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const matchesSearch = product.name.toLowerCase().indexOf(search) !== -1;
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <div className="catalog-head">
        <h2>Shop the collection</h2>
        <input
          className="search"
          type="search"
          placeholder="Search products"
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="chips">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            className={name === category ? 'chip active' : 'chip'}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="notice">No products match that search.</p>
      ) : (
        <div className="grid">
          {visible.map((product, i) => {
            const inCart = cart[product.id] || 0;
            const soldOut = product.stock < 1;
            const maxed = inCart >= product.stock;
            let label = 'Add to bag';
            if (soldOut) label = 'Sold out';
            else if (maxed) label = 'Max in bag';
            return (
              <article key={product.id} className="card" style={{ animationDelay: i * 50 + 'ms' }}>
                <div className="card-art" style={{ background: product.color + '22' }}>
                  <span aria-hidden="true">{product.emoji}</span>
                </div>
                <div className="card-body">
                  <span className="card-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="meter" aria-hidden="true">
                    <span style={{ width: Math.min(100, product.stock * 5) + '%' }} />
                  </div>
                  <div className="card-foot">
                    <div>
                      <strong className="price">{formatPrice(product.price)}</strong>
                      <span className={soldOut ? 'stock out' : 'stock'}>
                        {soldOut ? 'Out of stock' : product.stock + ' in stock'}
                      </span>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" disabled={soldOut || maxed} onClick={() => onAdd(product)}>
                      {label}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
`);

write('src/components/CartDrawer.js', String.raw`
'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function CartDrawer({ open, onClose, lines, total, onChangeQuantity, onPlaceOrder }) {
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.classList.add('lock');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('lock');
    };
  }, [open, onClose]);

  if (!open) return null;

  const showReceipt = receipt && lines.length === 0;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const order = await onPlaceOrder({ customer, phone, address });
      setReceipt(order);
      setCustomer('');
      setPhone('');
      setAddress('');
    } catch (err) {
      setError(err.message || 'Could not place the order.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="backdrop" aria-label="Close bag" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Bag">
        <div className="drawer-head">
          <h2>Your bag</h2>
          <button type="button" className="icon-x" onClick={onClose}>Close</button>
        </div>

        {showReceipt ? (
          <div className="receipt">
            <p className="eyebrow">Order saved</p>
            <h3>#{receipt.id}</h3>
            <p>{formatPrice(receipt.total)} · stock updated in the database</p>
            <p className="muted" style={{ marginTop: 8 }}>No card was charged. This is a demo checkout.</p>
            <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => { setReceipt(null); onClose(); }}>
              Keep shopping
            </button>
          </div>
        ) : (
          <>
            {lines.length === 0 && <p className="muted">Your bag is empty.</p>}
            {lines.map((line) => (
              <div className="line" key={line.id}>
                <div>
                  <div className="line-title">{line.emoji} {line.name}</div>
                  <div className="muted">{formatPrice(line.price)} · {line.stock} in stock</div>
                  <div className="qty">
                    <button type="button" aria-label="Decrease quantity" onClick={() => onChangeQuantity(line.id, -1)}>-</button>
                    <span>{line.quantity}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => onChangeQuantity(line.id, 1)} disabled={line.quantity >= line.stock}>+</button>
                  </div>
                </div>
                <strong>{formatPrice(line.price * line.quantity)}</strong>
              </div>
            ))}

            {lines.length > 0 && (
              <form onSubmit={submit}>
                <div className="total-row">
                  <span>Total</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
                {error && <p className="form-error">{error}</p>}
                <label className="label" htmlFor="buyer-name">Name</label>
                <input id="buyer-name" className="field" value={customer} onChange={(event) => setCustomer(event.target.value)} required />
                <label className="label" htmlFor="buyer-phone">Phone</label>
                <input id="buyer-phone" className="field" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
                <label className="label" htmlFor="buyer-address">Address</label>
                <textarea id="buyer-address" className="field" value={address} onChange={(event) => setAddress(event.target.value)} required />
                <p className="muted" style={{ margin: '10px 0' }}>Demo checkout records the order and reduces stock. No card is charged.</p>
                <button className="btn btn-primary" type="submit" disabled={busy}>
                  {busy ? 'Saving order...' : 'Place order'}
                </button>
              </form>
            )}
          </>
        )}
      </aside>
    </>
  );
}
`);

write('src/app/page.js', String.raw`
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
`);

write('src/app/api/products/route.js', String.raw`
import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await db.product.findMany({ orderBy: { id: 'asc' } });
    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    return NextResponse.json(
      { error: 'Database is not reachable. Add DATABASE_URL, then run npx prisma db push.' },
      { status: 500 }
    );
  }
}
`);

write('src/app/api/orders/route.js', String.raw`
import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

class OrderError extends Error {}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const customer = String((body && body.customer) || '').trim();
  const phone = String((body && body.phone) || '').trim();
  const address = String((body && body.address) || '').trim();
  const items = Array.isArray(body && body.items) ? body.items : [];

  if (!customer || !phone || !address) {
    return NextResponse.json({ error: 'Name, phone and address are required.' }, { status: 400 });
  }
  if (items.length === 0) {
    return NextResponse.json({ error: 'Your bag is empty.' }, { status: 400 });
  }

  const quantities = new Map();
  for (const item of items) {
    const productId = Number(item && item.productId);
    const quantity = Number(item && item.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return NextResponse.json({ error: 'The bag has an invalid item.' }, { status: 400 });
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }

  try {
    const order = await db.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: Array.from(quantities.keys()) } },
      });
      if (products.length !== quantities.size) {
        throw new OrderError('A product in your bag is no longer available.');
      }

      let total = 0;
      const lines = [];
      for (const product of products) {
        const quantity = quantities.get(product.id);
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw new OrderError('Not enough stock for ' + product.name + '.');
        }
        total += product.price * quantity;
        lines.push({ productId: product.id, quantity: product.price ? quantity : quantity, price: product.price });
      }

      return tx.order.create({
        data: {
          customer: customer,
          phone: phone,
          address: address,
          total: total,
          items: { create: lines },
        },
      });
    });

    return NextResponse.json({ order: order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error('POST /api/orders failed:', error);
    return NextResponse.json(
      { error: 'Could not place the order. Check DATABASE_URL and try again.' },
      { status: 500 }
    );
  }
}
`);

write('prisma/schema.prisma', String.raw`
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Product {
  id          Int         @id @default(autoincrement())
  name        String
  category    String
  description String
  price       Int
  stock       Int
  emoji       String
  color       String      @default("#f97316")
  createdAt   DateTime    @default(now())
  orderItems  OrderItem[]
}

model Order {
  id        Int         @id @default(autoincrement())
  customer  String
  phone     String
  address   String
  total     Int
  status    String      @default("PENDING")
  createdAt DateTime    @default(now())
  items     OrderItem[]
}

model OrderItem {
  id        Int     @id @default(autoincrement())
  orderId   Int
  productId Int
  quantity  Int
  price     Int
  order     Order   @relation(fields: [orderId], references: [id])
  product   Product @relation(fields: [productId], references: [id])
}
`);

write('prisma/seed.cjs', String.raw`
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const filePath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, 'utf8');
  text.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.charAt(0) === '#') return;
    const eq = trimmed.indexOf('=');
    if (eq === -1) return;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    const quoted = (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"')
      || (value.charAt(0) === "'" && value.charAt(value.length - 1) === "'");
    if (quoted) value = value.slice(1, -1);
    if (!process.env[key]) process.env[key] = value;
  });
}

loadEnv();

const prisma = new PrismaClient();

const products = [
  { name: 'AuraBeat Pro Headphones', category: 'Audio', description: 'Wireless over-ear headphones with a warm komola shell.', price: 12800, stock: 14, emoji: '🎧', color: '#f97316' },
  { name: 'PulseBuds', category: 'Audio', description: 'Compact earbuds with a charging case.', price: 4200, stock: 20, emoji: '🎵', color: '#ea580c' },
  { name: 'BoomGo Speaker', category: 'Audio', description: 'A portable speaker for a small room.', price: 7600, stock: 8, emoji: '🔊', color: '#c2410c' },
  { name: 'Komola Linen Shirt', category: 'Apparel', description: 'Breathable linen in a late-afternoon orange.', price: 3200, stock: 22, emoji: '👕', color: '#fb923c' },
  { name: 'Copper Desk Lamp', category: 'Home', description: 'A low, warm light for evening work.', price: 5400, stock: 9, emoji: '💡', color: '#d97706' },
  { name: 'Saffron Pour-Over Set', category: 'Home', description: 'Speckled clay, sized for one slow cup.', price: 2800, stock: 18, emoji: '☕', color: '#b45309' },
  { name: 'Atelier Tote', category: 'Carry', description: 'A structured tote for a laptop and market runs.', price: 4100, stock: 11, emoji: '👜', color: '#9a3412' },
  { name: 'Terrace Runners', category: 'Apparel', description: 'Cushioned daily trainers with a rust outsole.', price: 6900, stock: 12, emoji: '👟', color: '#ea580c' },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing. Copy .env.example to .env and paste your Postgres URL.');
  }
  const count = await prisma.product.count();
  if (count > 0) {
    console.log('Database already has ' + count + ' products. Skipping seed.');
    return;
  }
  await prisma.product.createMany({ data: products });
  console.log('Seeded ' + products.length + ' products.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
`);

write('.env.example', String.raw`
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
`);

write('SHOPMATE-SETUP.md', String.raw`
# ShopMate final — local setup and merge

The orange 3-tier app is now in this folder.

- Storefront: src/app and src/components
- API: src/app/api/products and src/app/api/orders
- Database: prisma/schema.prisma

Replaced files were copied to .shopmate-backup before overwrite.
Do not commit .env or .shopmate-backup.

## 1. Database

Copy .env.example to .env and paste a Neon or Supabase connection string.

## 2. Run locally

npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev

Open http://localhost:3000
Click the headphones. Every click changes the shell colour.
Place a demo order. Stock should drop. No card is charged.

## 3. Merge into main

git checkout -b feat/orange-3tier
git add .
git status
git commit -m "Add orange 3-tier ShopMate storefront"
git push -u origin feat/orange-3tier

On GitHub, open a Pull Request from feat/orange-3tier into main and merge it.
Do not use git push --force.

Before the live site can save orders, add DATABASE_URL in Vercel:
Settings, Environment Variables, then redeploy.
`);

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.scripts = Object.assign({}, pkg.scripts, {
  postinstall: 'prisma generate',
  'db:push': 'prisma db push',
  'db:seed': 'node prisma/seed.cjs',
});
pkg.dependencies = pkg.dependencies || {};
pkg.devDependencies = pkg.devDependencies || {};
if (!pkg.dependencies['@prisma/client']) pkg.dependencies['@prisma/client'] = '^6.0.0';
if (!pkg.devDependencies.prisma) pkg.devDependencies.prisma = '^6.0.0';
backup('package.json');
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('updated package.json');

if (!fs.existsSync(path.join(root, '.env'))) {
  console.log('No .env yet. Copy .env.example and paste DATABASE_URL before seeding.');
}

const ignorePath = path.join(root, '.gitignore');
let ignore = fs.existsSync(ignorePath) ? fs.readFileSync(ignorePath, 'utf8') : '';
['.env', '.shopmate-backup/'].forEach((line) => {
  const has = ignore.split(/\r?\n/).indexOf(line) !== -1;
  if (has) return;
  if (ignore && ignore.charAt(ignore.length - 1) !== '\n') ignore += '\n';
  ignore += line + '\n';
});
fs.writeFileSync(ignorePath, ignore, 'utf8');
console.log('updated .gitignore');

const must = [
  'src/app/page.js',
  'src/app/layout.js',
  'src/app/globals.css',
  'src/components/Header.js',
  'src/components/HeroProduct.js',
  'src/components/ProductCatalog.js',
  'src/components/CartDrawer.js',
  'src/app/api/orders/route.js',
  'prisma/schema.prisma',
];
must.forEach((rel) => {
  if (!fs.existsSync(path.join(root, rel))) {
    console.error('Missing after write: ' + rel);
    process.exit(1);
  }
});

console.log('');
console.log('ShopMate final files are in this folder.');
if (backedUp) console.log('Old files are in .shopmate-backup/' + stamp);
console.log('');
console.log('Next, in this same folder:');
console.log('  Copy-Item .env.example .env');
console.log('  notepad .env');
console.log('  npm install');
console.log('  npx prisma generate');
console.log('  npx prisma db push');
console.log('  npm run db:seed');
console.log('  npm run dev');
console.log('');
console.log('When localhost:3000 looks right, merge it:');
console.log('  git checkout -b feat/orange-3tier');
console.log('  git add .');
console.log('  git status');
console.log('  git commit -m "Add orange 3-tier ShopMate"');
console.log('  git push -u origin feat/orange-3tier');
console.log('Then open a Pull Request into main. Do not force-push.');
console.log('');