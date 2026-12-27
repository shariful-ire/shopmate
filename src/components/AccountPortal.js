'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPrice } from '../lib/format';
import Header from './Header';
import StoreAssistant from './StoreAssistant';
import TrackOrderDialog from './TrackOrderDialog';
import {
  getActiveDemoUser,
  hydrateOrder,
  readDemoRole,
  readDemoState,
  subscribeDemoState,
  updateDemoState,
  writeDemoRole,
} from '../lib/demo-store';

export default function AccountPortal({ demoMode = false }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [roleId, setRoleId] = useState('jane');
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState('');

  async function loadDb() {
    setLoading(true);
    try {
      const [accountResponse, ordersResponse] = await Promise.all([
        fetch('/api/account'),
        fetch('/api/account/orders'),
      ]);
      if (accountResponse.status === 401) { router.replace('/login'); return; }
      const accountData = await accountResponse.json();
      const ordersData = await ordersResponse.json();
      if (!accountResponse.ok || !ordersResponse.ok) {
        throw new Error(accountData.error || ordersData.error || 'Could not load your account.');
      }
      setUser(accountData.user);
      setOrders(ordersData.orders);
    } catch (err) {
      setError(err.message || 'Could not load your account.');
    } finally {
      setLoading(false);
    }
  }

  function loadDemo() {
    const state = readDemoState();
    const activeRole = readDemoRole();
    setRoleId(activeRole);
    const activeUser = getActiveDemoUser(state, activeRole);
    setUser(activeUser);
    if (activeUser) {
      const userOrders = state.orders
        .filter((order) => order.userId === activeUser.id)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .map((order) => hydrateOrder(order, state));
      setOrders(userOrders);
    } else {
      setOrders([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (demoMode) {
      const timer = setTimeout(loadDemo, 0);
      const unsubscribe = subscribeDemoState(loadDemo);
      return () => {
        clearTimeout(timer);
        unsubscribe();
      };
    }
    const timer = setTimeout(loadDb, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode]);

  async function saveProfile(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    if (demoMode) {
      const name = String(payload.name || '').trim();
      const phone = String(payload.phone || '').trim();
      if (name.length < 2) { setError('Please enter a valid name.'); return; }
      updateDemoState((state) => ({
        ...state,
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, name, phone } : entry
        ),
      }));
      setMessage('Profile updated.');
      return;
    }

    const response = await fetch('/api/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not save your profile.'); return; }
    setUser(data.user);
    setMessage('Profile updated.');
  }

  async function requestReturn(event, orderId) {
    event.preventDefault();
    setError('');
    setMessage('');
    const reason = String(new FormData(event.currentTarget).get('reason') || '').trim();

    if (demoMode) {
      if (reason.length < 5) { setError('Please describe why you are returning this order.'); return; }
      updateDemoState((state) => {
        if (state.returns.some((item) => item.orderId === orderId)) return state;
        const nextId = state.nextReturnId || 202;
        return {
          ...state,
          returns: [
            {
              id: nextId,
              orderId,
              status: 'PENDING',
              reason,
              decision: null,
              refundedAt: null,
              restockedAt: null,
              createdAt: new Date().toISOString(),
            },
            ...state.returns,
          ],
          nextReturnId: nextId + 1,
        };
      });
      setMessage('Return request submitted. Switch to Alex (Staff Admin) to review it in Staff Operations.');
      return;
    }

    const response = await fetch('/api/account/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, reason }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not request a return.'); return; }
    setMessage('Return request submitted.');
    loadDb();
  }

  async function logout() {
    if (demoMode) {
      writeDemoRole('guest');
      setMessage('Switched to Guest Shopper.');
      return;
    }
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/');
  }

  function openTrack(orderId = '') {
    setTrackOrderId(orderId ? String(orderId) : '');
    setTrackOpen(true);
  }

  return (
    <>
      <Header
        active="account"
        onTrackOrder={() => openTrack('')}
        showRoleSwitcher={demoMode}
      />
      <main className="portal-wrap portal-wide">
        <div className="portal-heading">
          <p className="eyebrow">{demoMode ? 'Customer account · Demo mode' : 'Customer account'}</p>
          <h1>My Account</h1>
          <p className="muted">
            {demoMode && roleId === 'guest'
              ? 'You are browsing as Guest Shopper.'
              : 'Manage your profile, track orders, and submit return requests.'}
          </p>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="success-note" role="status">{message}</p>}
        {loading && <p className="notice">Loading your account…</p>}

        {!loading && demoMode && !user && (
          <section className="portal-card">
            <h2>Browsing as Guest Shopper</h2>
            <p className="muted">Switch roles to explore a sample customer account with order history and return requests, or sign in with your account.</p>
            <div className="button-row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="button" onClick={() => writeDemoRole('jane')}>
                Switch to Jane (Customer)
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => writeDemoRole('alex')}>
                Switch to Alex (Staff Admin)
              </button>
              <Link className="btn btn-soft" href="/login">Sign in</Link>
            </div>
          </section>
        )}

        {!loading && user && (
          <div className="portal-grid">
            <section className="portal-card">
              <h2>Profile</h2>
              <form className="portal-form" key={`${user.id}-${user.name}-${user.phone}`} onSubmit={saveProfile}>
                <label className="label" htmlFor="profile-name">Name</label>
                <input className="field" id="profile-name" name="name" defaultValue={user.name} minLength={2} maxLength={100} required />
                <label className="label" htmlFor="profile-email">Email</label>
                <input className="field" id="profile-email" value={user.email} disabled readOnly />
                <label className="label" htmlFor="profile-phone">Phone</label>
                <input className="field" id="profile-phone" name="phone" defaultValue={user.phone} type="tel" maxLength={40} />
                <div className="button-row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" type="submit">Save profile</button>
                  <button className="btn btn-ghost" type="button" onClick={logout}>
                    {demoMode ? 'Switch to Guest' : 'Log out'}
                  </button>
                </div>
              </form>
            </section>

            <section className="portal-card orders-card">
              <h2>Your orders</h2>
              {orders.length === 0 && (
                <p className="muted">No account orders yet. Place an order from the Catalog while signed in to see it here.</p>
              )}
              <div className="stack">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-card-head">
                      <div>
                        <strong>Order #{order.id}</strong>
                        <div className="muted">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <span className={['CANCELLED', 'REFUNDED'].includes(order.status) ? 'status-pill status-muted' : 'status-pill'}>
                        {order.status}
                      </span>
                    </div>
                    <div className="muted">
                      {order.items.map((item) => `${item.product.emoji || ''} ${item.product.name} × ${item.quantity}`).join(' · ')}
                    </div>
                    <div className="order-card-head">
                      <strong>{formatPrice(order.total)}</strong>
                      <button className="btn btn-soft btn-sm" type="button" onClick={() => openTrack(order.id)}>
                        Track order
                      </button>
                    </div>
                    {order.returnRequest ? (
                      <p className="muted">
                        Return: <strong>{order.returnRequest.status}</strong>
                        {order.returnRequest.decision ? ` · ${order.returnRequest.decision}` : ''}
                      </p>
                    ) : (
                      ['SHIPPED', 'DELIVERED'].includes(String(order.status).toUpperCase()) && (
                        <form className="return-form" onSubmit={(event) => requestReturn(event, order.id)}>
                          <label className="label" htmlFor={`return-${order.id}`}>Request a return</label>
                          <textarea
                            className="field"
                            id={`return-${order.id}`}
                            name="reason"
                            minLength={5}
                            maxLength={1000}
                            placeholder="Tell us why you’re returning this order"
                            required
                          />
                          <button className="btn btn-soft btn-sm" type="submit">Submit return request</button>
                        </form>
                      )
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
      <TrackOrderDialog open={trackOpen} initialOrderId={trackOrderId} onClose={() => setTrackOpen(false)} />
      <StoreAssistant />
    </>
  );
}
