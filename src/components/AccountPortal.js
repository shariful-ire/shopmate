'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '../lib/format';
import StoreAssistant from './StoreAssistant';

export default function AccountPortal() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const [accountResponse, ordersResponse] = await Promise.all([fetch('/api/account'), fetch('/api/account/orders')]);
      if (accountResponse.status === 401) { window.location.assign('/login'); return; }
      const accountData = await accountResponse.json();
      const ordersData = await ordersResponse.json();
      if (!accountResponse.ok || !ordersResponse.ok) throw new Error(accountData.error || ordersData.error || 'Could not load your account.');
      setUser(accountData.user);
      setOrders(ordersData.orders);
    } catch (err) { setError(err.message || 'Could not load your account.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function saveProfile(event) {
    event.preventDefault(); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/account', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form.entries())) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not save your profile.'); return; }
    setUser(data.user); setMessage('Profile updated.');
  }

  async function requestReturn(event, orderId) {
    event.preventDefault(); setError(''); setMessage('');
    const reason = new FormData(event.currentTarget).get('reason');
    const response = await fetch('/api/account/returns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, reason }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not request a return.'); return; }
    setMessage('Return request submitted.');
    load();
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.assign('/');
  }

  return (
    <main className="portal-wrap portal-wide">
      <header className="portal-top"><a className="brand" href="/">Shopmate</a><div><a className="btn btn-soft" href="/">Shop</a><button className="btn btn-outline" type="button" onClick={logout}>Log out</button></div></header>
      <div className="portal-heading"><p className="eyebrow">Customer account</p><h1>Your Account</h1><p className="muted">Your profile and order history are private to your account.</p></div>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="success-note" role="status">{message}</p>}
      {loading && <p className="notice">Loading your account…</p>}
      {!loading && user && <div className="portal-grid">
        <section className="portal-card"><h2>Profile</h2><form className="portal-form" onSubmit={saveProfile}>
          <label className="label" htmlFor="profile-name">Name</label><input className="field" id="profile-name" name="name" defaultValue={user.name} minLength={2} maxLength={100} required />
          <label className="label" htmlFor="profile-email">Email</label><input className="field" id="profile-email" value={user.email} disabled readOnly />
          <label className="label" htmlFor="profile-phone">Phone</label><input className="field" id="profile-phone" name="phone" defaultValue={user.phone} type="tel" maxLength={40} />
          <button className="btn btn-primary" type="submit">Save profile</button>
        </form></section>
        <section className="portal-card orders-card"><h2>Your orders</h2>
          {orders.length === 0 && <p className="muted">No account orders yet. Orders placed while signed in appear here.</p>}
          <div className="stack">{orders.map((order) => <article className="order-card" key={order.id}>
            <div className="order-card-head"><div><strong>Order #{order.id}</strong><div className="muted">{new Date(order.createdAt).toLocaleDateString()}</div></div><span className="status-pill">{order.status}</span></div>
            <div className="muted">{order.items.map((item) => `${item.product.emoji || ''} ${item.product.name} × ${item.quantity}`).join(' · ')}</div>
            <strong>{formatPrice(order.total)}</strong>
            {order.returnRequest ? <p className="muted">Return: {order.returnRequest.status}{order.returnRequest.decision ? ` · ${order.returnRequest.decision}` : ''}</p> : ['SHIPPED', 'DELIVERED'].includes(String(order.status).toUpperCase()) && <form className="return-form" onSubmit={(event) => requestReturn(event, order.id)}><label className="label" htmlFor={`return-${order.id}`}>Request a return</label><textarea className="field" id={`return-${order.id}`} name="reason" minLength={5} maxLength={1000} placeholder="Tell us why you’re returning this order" required /><button className="btn btn-soft" type="submit">Submit request</button></form>}
          </article>)}</div>
        </section>
      </div>}
      <StoreAssistant />
    </main>
  );
}
