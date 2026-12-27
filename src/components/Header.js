'use client';

import { useEffect, useState } from 'react';

export default function Header({ cartCount, onCartClick }) {
  const [storeName, setStoreName] = useState('Shopmate');
  useEffect(() => {
    fetch('/api/store-settings', { cache: 'no-store' }).then((response) => response.json()).then((settings) => {
      if (settings.storeName) setStoreName(settings.storeName);
    }).catch(() => {});
  }, []);

  return (
    <header className="header">
      <div className="topbar">Free delivery over ৳2,500 · Demo checkout does not charge a card</div>
      <div className="container header-inner">
        <a className="brand" href="#top">
          <span className="brand-mark">S</span>
          <span className="brand-name">{storeName}</span>
        </a>
        <nav className="nav">
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="/account">Account</a>
          <a href="/login">Log in</a>
        </nav>
        <button type="button" className="cart-button" onClick={onCartClick} aria-label={'Open bag, ' + cartCount + ' items'}>
          Bag
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
