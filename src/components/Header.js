'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import {
  DEMO_ROLES,
  readCart,
  readDemoRole,
  readDemoState,
  subscribeDemoState,
  writeDemoRole,
} from '../lib/demo-store';
import TrackOrderDialog from './TrackOrderDialog';

export default function Header({
  active = 'catalog',
  cartCount,
  onCartClick,
  onTrackOrder,
  showRoleSwitcher = true,
}) {
  const roleSelectId = useId();
  const [storeName, setStoreName] = useState('Shopmate');
  const [roleId, setRoleId] = useState('jane');
  const [localCartCount, setLocalCartCount] = useState(0);
  const [trackOpen, setTrackOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const state = readDemoState();
      setRoleId(readDemoRole());
      if (state.settings?.storeName) setStoreName(state.settings.storeName);
      const cart = readCart();
      const total = Object.values(cart).reduce((sum, qty) => {
        const value = Number(qty);
        return Number.isInteger(value) && value > 0 ? sum + value : sum;
      }, 0);
      setLocalCartCount(total);
    };
    sync();

    fetch('/api/store-settings', { cache: 'no-store' })
      .then((response) => response.json())
      .then((settings) => {
        if (settings?.persisted && settings.storeName) setStoreName(settings.storeName);
      })
      .catch(() => {});

    return subscribeDemoState(sync);
  }, []);

  const badgeCount = typeof cartCount === 'number' ? cartCount : localCartCount;

  function handleRoleChange(event) {
    writeDemoRole(event.target.value);
  }

  function handleTrackClick() {
    if (onTrackOrder) onTrackOrder();
    else setTrackOpen(true);
  }

  return (
    <>
      <header className="header">
        <div className="topbar">Free delivery over ৳2,500 · Demo checkout does not charge a card</div>
        <div className="container header-inner">
          <Link className="brand" href="/">
            <span className="brand-mark">S</span>
            <span className="brand-name">{storeName}</span>
          </Link>

          <nav className="nav" aria-label="Main navigation">
            <Link className={active === 'catalog' ? 'nav-pill active' : 'nav-pill'} href="/">
              Catalog
            </Link>
            {onCartClick ? (
              <button
                type="button"
                className="nav-pill nav-cart-btn"
                onClick={onCartClick}
                aria-label={'Open cart, ' + badgeCount + ' items'}
              >
                <span>Cart</span>
                <span className="nav-cart-badge">{badgeCount}</span>
              </button>
            ) : (
              <Link className="nav-pill nav-cart-btn" href="/#shop" aria-label={'Cart, ' + badgeCount + ' items'}>
                <span>Cart</span>
                <span className="nav-cart-badge">{badgeCount}</span>
              </Link>
            )}
            <Link className={active === 'account' ? 'nav-pill active' : 'nav-pill'} href="/account">
              My Account
            </Link>
            <Link className={active === 'studio' ? 'nav-pill active' : 'nav-pill'} href="/studio">
              Staff Operations
            </Link>
          </nav>

          <div className="header-actions">
            <button type="button" className="btn-track" onClick={handleTrackClick}>
              Track Order
            </button>
            {showRoleSwitcher && (
              <div className="role-switcher">
                <label htmlFor={roleSelectId} className="role-switcher-label">Role:</label>
                <select
                  id={roleSelectId}
                  className="role-switcher-select"
                  value={roleId}
                  onChange={handleRoleChange}
                >
                  {DEMO_ROLES.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </header>
      {!onTrackOrder && <TrackOrderDialog open={trackOpen} onClose={() => setTrackOpen(false)} />}
    </>
  );
}
