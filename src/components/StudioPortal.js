'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPrice } from '../lib/format';

const NEXT = { PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PACKED', 'CANCELLED'], PACKED: ['SHIPPED'], SHIPPED: ['DELIVERED'], DELIVERED: [], CANCELLED: [], REFUNDED: [] };

export default function StudioPortal() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    let response;
    try { response = await fetch('/api/studio', { cache: 'no-store' }); }
    catch { setError('Studio could not reach the server. Check your connection and try again.'); return; }
    const result = await response.json();
    if (response.status === 401) { router.replace('/login'); return; }
    if (response.status === 403) { router.replace('/account'); return; }
    if (!response.ok) { setError(result.error || 'Could not load Studio.'); return; }
    setData(result);
  }

  // Initial network loading is asynchronous; state updates happen after the fetch resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  async function mutate(url, method, payload, success) {
    setError(''); setMessage('');
    const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not save changes.'); return false; }
    setMessage(success); await load(); return true;
  }

  async function removeProduct(product) {
    if (!window.confirm(`Remove “${product.name}” from the shop?`)) return;
    const response = await fetch('/api/studio/products', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: product.id }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not remove product.'); return; }
    setMessage(result.archived ? 'Product hidden from the shop. Its order history was kept.' : 'Product removed.');
    await load();
  }

  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.replace('/'); }

  if (!data) return <main className="portal-wrap"><p className="notice">{error || 'Loading Studio…'}</p></main>;
  const pendingReturns = data.returns.filter((item) => item.status === 'PENDING');

  return (
    <main className="portal-wrap portal-wide studio-page">
      <header className="portal-top"><Link className="brand" href="/">ShopMate Studio</Link><div><Link className="btn btn-soft" href="/">Shop</Link><button className="btn btn-outline" onClick={logout}>Log out</button></div></header>
      <div className="portal-heading"><p className="eyebrow">Admin workspace</p><h1>Store Studio</h1><p className="muted">Manage products, stock and orders. Every change is checked by the server.</p><a className="btn btn-primary" href="#product-manager">Manage products</a></div>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="success-note" role="status">{message}</p>}
      <section className="metric-grid">
        <article className="metric-card"><span>Orders</span><strong>{data.totalOrders}</strong></article>
        <article className="metric-card"><span>Recorded revenue</span><strong>{formatPrice(data.revenue)}</strong></article>
        <article className="metric-card"><span>Low stock (5 or less)</span><strong>{data.lowStock.length}</strong></article>
        <article className="metric-card"><span>Pending returns</span><strong>{pendingReturns.length}</strong></article>
      </section>

      <div className="studio-columns">
        <section className="portal-card" id="product-manager"><h2>Product management</h2><p className="muted">Add new products or edit price, stock and visibility. Products with order history are hidden instead of deleted.</p><form className="portal-form product-create" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; const payload = Object.fromEntries(new FormData(form).entries()); payload.price = Number(payload.price); payload.stock = Number(payload.stock); if (await mutate('/api/studio/products', 'POST', payload, 'Product added to the catalog.')) form.reset(); }}>
          <h3>Add a product</h3><label className="label">Product name<input className="field" name="name" required maxLength={120} /></label><div className="form-row"><label className="label">Category<input className="field" name="category" required /></label><label className="label">Emoji<input className="field" name="emoji" defaultValue="📦" /></label></div><label className="label">Description<textarea className="field" name="description" required /></label><div className="form-row"><label className="label">Price (৳)<input className="field" name="price" type="number" min="0" step="1" required /></label><label className="label">Stock<input className="field" name="stock" type="number" min="0" step="1" required /></label></div><button className="btn btn-primary">Add product</button>
        </form>
          <div className="stack inventory-list">{data.products.map((product) => <form className="inventory-row" key={product.id} onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const payload = Object.fromEntries(form.entries()); payload.id = product.id; payload.price = Number(payload.price); payload.stock = Number(payload.stock); payload.isActive = form.get('isActive') === 'on'; await mutate('/api/studio/products', 'PATCH', payload, 'Inventory updated.'); }}>
            <div className="inventory-title"><strong>{product.emoji} {product.name}</strong><span className={product.isActive ? 'status-pill' : 'status-pill status-muted'}>{product.isActive ? 'Visible' : 'Hidden'}</span></div><label className="label">Product name<input className="field" name="name" defaultValue={product.name} required maxLength={120} /></label><div className="form-row"><label className="label">Category<input className="field" name="category" defaultValue={product.category} required maxLength={60} /></label><label className="label">Emoji<input className="field" name="emoji" defaultValue={product.emoji} maxLength={8} /></label></div><label className="label">Description<textarea className="field" name="description" defaultValue={product.description} required maxLength={3000} /></label><input type="hidden" name="color" value={product.color} /><div className="form-row"><label className="label">Price<input className="field" name="price" type="number" min="0" defaultValue={product.price} required /></label><label className="label">Stock<input className="field" name="stock" type="number" min="0" defaultValue={product.stock} required /></label></div><label className="check-row"><input type="checkbox" name="isActive" defaultChecked={product.isActive} /> Show in shop</label><div className="button-row"><button className="btn btn-soft" type="submit">Save product</button><button className="btn btn-outline" type="button" onClick={() => removeProduct(product)}>Remove</button></div>
          </form>)}</div>
        </section>

        <section className="portal-card"><h2>Order workflow</h2>{data.orders.length === 0 ? <p className="muted">No orders yet.</p> : <div className="stack">{data.orders.map((order) => <article className="order-card" key={order.id}><div className="order-card-head"><div><strong>#{order.id} · {order.customer}</strong><div className="muted">{order.phone} · {order.address} · {new Date(order.createdAt).toLocaleDateString()}</div></div><span className="status-pill">{order.status}</span></div><p className="muted">{order.items.map((item) => `${item.product.emoji || ''} ${item.product.name} × ${item.quantity}`).join(' · ')}</p><strong>{formatPrice(order.total)}</strong>{(NEXT[String(order.status).toUpperCase()] || []).length > 0 && <form className="form-row order-action" onSubmit={(event) => { event.preventDefault(); mutate('/api/studio/orders', 'PATCH', { id: order.id, status: new FormData(event.currentTarget).get('status') }, 'Order status updated.'); }}><select className="field" name="status" defaultValue=""><option value="" disabled>Change status</option>{NEXT[String(order.status).toUpperCase()].map((status) => <option key={status} value={status}>{status}</option>)}</select><button className="btn btn-soft" type="submit">Update</button></form>}</article>)}</div>}</section>

        <section className="portal-card"><h2>Returns</h2>{data.returns.length === 0 ? <p className="muted">No return requests.</p> : <div className="stack">{data.returns.map((item) => <article className="order-card" key={item.id}><div className="order-card-head"><strong>Return #{item.id} · Order #{item.order.id}</strong><span className="status-pill">{item.status}</span></div><p>{item.reason}</p><p className="muted">{item.order.customer} · {formatPrice(item.order.total)}</p>{item.status === 'PENDING' && <div className="button-row"><button className="btn btn-soft" onClick={() => mutate('/api/studio/returns', 'PATCH', { id: item.id, action: 'APPROVE' }, 'Return approved.')}>Approve</button><button className="btn btn-outline" onClick={() => mutate('/api/studio/returns', 'PATCH', { id: item.id, action: 'REJECT' }, 'Return rejected.')}>Reject</button></div>}{item.status === 'APPROVED' && <button className="btn btn-primary" onClick={() => mutate('/api/studio/returns', 'PATCH', { id: item.id, action: 'REFUND' }, 'Refund recorded and stock restored once.')}>Record refund &amp; restock</button>}{item.status === 'REFUNDED' && <p className="muted">Refund marked; no card payment was processed. Stock restored.</p>}</article>)}</div>}</section>

        <section className="portal-card"><h2>Customers &amp; roles</h2><div className="stack">{data.customers.map((customer) => <div className="customer-row" key={customer.id}><div><strong>{customer.name}</strong><div className="muted">{customer.email} · {customer.phone || 'No phone'}</div></div><select aria-label={`Role for ${customer.name}`} className="field role-select" value={customer.role} onChange={(event) => mutate('/api/studio/customers', 'PATCH', { id: customer.id, role: event.target.value }, 'User role updated.')}><option value="CUSTOMER">Customer</option><option value="ADMIN">Admin</option></select></div>)}</div></section>

        <section className="portal-card"><h2>Reports</h2><h3>Orders by status</h3><div className="report-list">{Object.entries(data.statusCounts).map(([status, count]) => <div key={status}><span>{status}</span><strong>{count}</strong></div>)}</div><h3>Best-selling products</h3>{data.topProducts.length ? <ol className="top-products">{data.topProducts.map(({ product, quantity }) => <li key={product?.id}>{product?.name || 'Removed product'} <strong>× {quantity}</strong></li>)}</ol> : <p className="muted">Sales data will appear after orders.</p>}<p className="muted">Revenue uses recorded order totals and excludes cancelled/refunded orders. Card payments are not processed.</p></section>

        <section className="portal-card"><h2>Shop settings</h2><form className="portal-form" onSubmit={(event) => { event.preventDefault(); const payload = Object.fromEntries(new FormData(event.currentTarget).entries()); mutate('/api/studio/settings', 'PATCH', payload, 'Shop settings saved.'); }}><label className="label">Shop name<input className="field" name="storeName" defaultValue={data.settings?.storeName || 'ShopMate'} maxLength={100} required /></label><label className="label">ChatterMate HTTPS widget URL (optional)<input className="field" name="chatterMateUrl" type="url" defaultValue={data.settings?.chatterMateUrl || ''} placeholder="https://…" /></label><p className="muted">Leave blank until you have a real ChatterMate URL. No simulated AI answers are shown.</p><button className="btn btn-primary">Save settings</button></form></section>
      </div>
    </main>
  );
}
