'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice } from '../lib/format';
import Header from './Header';
import TrackOrderDialog from './TrackOrderDialog';
import {
  buildStudioSnapshot,
  readDemoRole,
  readDemoState,
  subscribeDemoState,
  updateDemoState,
  writeDemoRole,
} from '../lib/demo-store';

const NEXT = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export default function StudioPortal({ demoMode = false }) {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [roleId, setRoleId] = useState('jane');
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState('');
  const [chatStatus, setChatStatus] = useState(null);
  const [chatTestNote, setChatTestNote] = useState('');
  const [testingChat, setTestingChat] = useState(false);

  async function loadDb() {
    let response;
    try { response = await fetch('/api/studio', { cache: 'no-store' }); }
    catch { setError('Studio could not reach the server. Check your connection and try again.'); return; }
    const result = await response.json();
    if (response.status === 401) { router.replace('/login'); return; }
    if (response.status === 403) { router.replace('/account'); return; }
    if (!response.ok) { setError(result.error || 'Could not load Studio.'); return; }
    setData(result);
  }

  function loadDemo() {
    const activeRole = readDemoRole();
    setRoleId(activeRole);
    setData(buildStudioSnapshot(readDemoState()));
  }

  // Initial loading happens in an effect; demo state syncs across role/data changes.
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

  useEffect(() => {
    let active = true;
    fetch('/api/chat', { cache: 'no-store' })
      .then((response) => response.json())
      .then((result) => {
        if (active) setChatStatus(result);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function testChatterMateApi() {
    setTestingChat(true);
    setChatTestNote('');
    setError('');
    try {
      const response = await fetch('/api/chat?check=models', { cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setChatTestNote(result.error || 'ChatterMate API check failed.');
        return;
      }
      const modelCount = Array.isArray(result.probe?.models) ? result.probe.models.length : 0;
      setChatStatus(result);
      setChatTestNote(
        modelCount > 0
          ? `Connected to ${result.probe.baseUrl}. ${modelCount} model(s) returned.`
          : `Connected to ${result.probe?.baseUrl || 'ChatterMate API'}.`
      );
    } catch {
      setChatTestNote('Could not reach /api/chat.');
    } finally {
      setTestingChat(false);
    }
  }

  function openTrack(orderId = '') {
    setTrackOrderId(orderId ? String(orderId) : '');
    setTrackOpen(true);
  }

  function demoMutate(action, success) {
    setError('');
    setMessage('');
    try {
      updateDemoState(action);
      setMessage(success);
      return true;
    } catch (err) {
      setError(err.message || 'Could not save changes.');
      return false;
    }
  }

  async function mutate(url, method, payload, success) {
    setError('');
    setMessage('');
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not save changes.'); return false; }
    setMessage(success);
    await loadDb();
    return true;
  }

  async function createProduct(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const price = Number(payload.price);
    const stock = Number(payload.stock);

    if (demoMode) {
      const ok = demoMutate((state) => {
        const nextId = state.nextProductId || 9400;
        const newProduct = {
          id: nextId,
          name: String(payload.name || '').trim(),
          category: String(payload.category || 'General').trim(),
          emoji: String(payload.emoji || '📦').trim() || '📦',
          description: String(payload.description || '').trim(),
          price: Math.max(0, Math.round(price)),
          stock: Math.max(0, Math.round(stock)),
          color: '#f97316',
          isActive: true,
        };
        return {
          ...state,
          products: [newProduct, ...state.products],
          nextProductId: nextId + 1,
        };
      }, 'Product added to the catalog.');
      if (ok) form.reset();
      return;
    }

    if (await mutate('/api/studio/products', 'POST', { ...payload, price, stock }, 'Product added to the catalog.')) {
      form.reset();
    }
  }

  async function updateProduct(event, product) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const price = Number(payload.price);
    const stock = Number(payload.stock);
    const isActive = form.get('isActive') === 'on';

    if (demoMode) {
      demoMutate((state) => ({
        ...state,
        products: state.products.map((item) =>
          item.id === product.id
            ? {
                ...item,
                name: String(payload.name || item.name).trim(),
                category: String(payload.category || item.category).trim(),
                emoji: String(payload.emoji || item.emoji).trim() || '📦',
                description: String(payload.description || item.description).trim(),
                price: Math.max(0, Math.round(price)),
                stock: Math.max(0, Math.round(stock)),
                isActive,
              }
            : item
        ),
      }), 'Inventory updated.');
      return;
    }

    await mutate('/api/studio/products', 'PATCH', { ...payload, id: product.id, price, stock, isActive }, 'Inventory updated.');
  }

  async function removeProduct(product) {
    if (!window.confirm(`Remove “${product.name}” from the shop?`)) return;

    if (demoMode) {
      const state = readDemoState();
      const usedInOrder = state.orders.some((order) => order.items.some((item) => item.productId === product.id));
      demoMutate((current) => ({
        ...current,
        products: usedInOrder
          ? current.products.map((item) => (item.id === product.id ? { ...item, isActive: false } : item))
          : current.products.filter((item) => item.id !== product.id),
      }), usedInOrder ? 'Product hidden from the shop. Its order history was kept.' : 'Product removed.');
      return;
    }

    const response = await fetch('/api/studio/products', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) { setError(result.error || 'Could not remove product.'); return; }
    setMessage(result.archived ? 'Product hidden from the shop. Its order history was kept.' : 'Product removed.');
    await loadDb();
  }

  async function updateOrderStatus(order, status) {
    if (!status) return;
    if (demoMode) {
      demoMutate((state) => {
        const products = state.products.map((item) => ({ ...item }));
        const orders = state.orders.map((item) => {
          if (item.id !== order.id) return item;
          if (status === 'CANCELLED' && item.status !== 'CANCELLED') {
            for (const line of item.items) {
              const target = products.find((p) => p.id === line.productId);
              if (target) target.stock += line.quantity;
            }
          }
          return { ...item, status };
        });
        return { ...state, products, orders };
      }, `Order #${order.id} updated to ${status}.`);
      return;
    }
    await mutate('/api/studio/orders', 'PATCH', { id: order.id, status }, 'Order status updated.');
  }

  async function handleReturnAction(item, action) {
    if (demoMode) {
      demoMutate((state) => {
        const products = state.products.map((product) => ({ ...product }));
        const orders = state.orders.map((order) => ({ ...order }));
        const now = new Date().toISOString();
        const returns = state.returns.map((entry) => {
          if (entry.id !== item.id) return entry;
          if (action === 'APPROVE') return { ...entry, status: 'APPROVED', decision: 'Approved by staff.' };
          if (action === 'REJECT') return { ...entry, status: 'REJECTED', decision: 'Rejected by staff.' };
          if (action === 'REFUND' && entry.status === 'APPROVED' && !entry.refundedAt) {
            const targetOrder = orders.find((order) => order.id === entry.orderId);
            if (targetOrder) {
              targetOrder.status = 'REFUNDED';
              for (const line of targetOrder.items) {
                const product = products.find((p) => p.id === line.productId);
                if (product) product.stock += line.quantity;
              }
            }
            return {
              ...entry,
              status: 'REFUNDED',
              refundedAt: now,
              restockedAt: now,
              decision: 'Refund recorded; no card payment was processed by Shopmate.',
            };
          }
          return entry;
        });
        return { ...state, products, orders, returns };
      }, action === 'REFUND' ? 'Refund recorded and stock restored once.' : `Return ${action.toLowerCase()}d.`);
      return;
    }

    const label = action === 'REFUND'
      ? 'Refund recorded and stock restored once.'
      : action === 'APPROVE'
        ? 'Return approved.'
        : 'Return rejected.';
    await mutate('/api/studio/returns', 'PATCH', { id: item.id, action }, label);
  }

  async function updateCustomerRole(customer, nextRole) {
    if (demoMode) {
      demoMutate((state) => {
        const adminCount = state.users.filter((u) => u.role === 'ADMIN').length;
        if (customer.role === 'ADMIN' && nextRole !== 'ADMIN' && adminCount <= 1) {
          throw new Error('At least one staff admin must remain.');
        }
        return {
          ...state,
          users: state.users.map((u) => (u.id === customer.id ? { ...u, role: nextRole } : u)),
        };
      }, 'User role updated.');
      return;
    }
    await mutate('/api/studio/customers', 'PATCH', { id: customer.id, role: nextRole }, 'User role updated.');
  }

  async function saveSettings(event) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (demoMode) {
      const storeName = String(payload.storeName || '').trim();
      if (storeName.length < 2) { setError('Enter a valid shop name.'); return; }
      demoMutate((state) => ({
        ...state,
        settings: {
          ...state.settings,
          storeName,
          chatterMateUrl: String(payload.chatterMateUrl || '').trim(),
        },
      }), 'Shop settings saved.');
      return;
    }
    await mutate('/api/studio/settings', 'PATCH', payload, 'Shop settings saved.');
  }

  if (demoMode && roleId !== 'alex') {
    return (
      <>
        <Header active="studio" onTrackOrder={() => openTrack('')} showRoleSwitcher />
        <main className="portal-wrap">
          <div className="portal-heading">
            <p className="eyebrow">Staff Operations · Access control</p>
            <h1>Admin access required</h1>
            <p className="muted">
              You are currently viewing as <strong>{roleId === 'jane' ? 'Jane (Customer)' : 'Guest Shopper'}</strong>.
              Switch to <strong>Alex (Staff Admin)</strong> to manage products, inventory, orders, returns, and reports.
            </p>
          </div>
          <section className="portal-card">
            <div className="button-row" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="button" onClick={() => writeDemoRole('alex')}>
                Switch to Alex (Staff Admin)
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => router.push('/')}>
                Back to Catalog
              </button>
            </div>
          </section>
        </main>
        <TrackOrderDialog open={trackOpen} initialOrderId={trackOrderId} onClose={() => setTrackOpen(false)} />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Header active="studio" onTrackOrder={() => openTrack('')} showRoleSwitcher={demoMode} />
        <main className="portal-wrap"><p className="notice">{error || 'Loading Staff Operations…'}</p></main>
        <TrackOrderDialog open={trackOpen} initialOrderId={trackOrderId} onClose={() => setTrackOpen(false)} />
      </>
    );
  }

  const pendingReturns = data.returns.filter((item) => item.status === 'PENDING');
  const visibleProducts = demoMode ? data.products.slice(0, 24) : data.products;

  return (
    <>
      <Header active="studio" onTrackOrder={() => openTrack('')} showRoleSwitcher={demoMode} />
      <main className="portal-wrap portal-wide studio-page">
        <div className="portal-heading">
          <p className="eyebrow">{demoMode ? 'Staff Operations · Alex (Staff Admin) · Demo mode' : 'Admin workspace'}</p>
          <h1>Staff Operations</h1>
          <p className="muted">Manage products, stock, orders, returns, customers, and store settings.</p>
          <a className="btn btn-primary" style={{ marginTop: 12 }} href="#product-manager">Manage products</a>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="success-note" role="status">{message}</p>}

        <section className="metric-grid">
          <article className="metric-card"><span>Orders</span><strong>{data.totalOrders}</strong></article>
          <article className="metric-card"><span>Recorded revenue</span><strong>{formatPrice(data.revenue)}</strong></article>
          <article className="metric-card"><span>Low stock (5 or less)</span><strong>{data.lowStock.length}</strong></article>
          <article className="metric-card"><span>Pending returns</span><strong>{pendingReturns.length}</strong></article>
        </section>

        <div className="studio-columns">
          <section className="portal-card" id="product-manager">
            <h2>Product management</h2>
            <p className="muted">Add new products or edit price, stock and visibility. Products with order history are hidden instead of deleted.</p>
            <form className="portal-form product-create" onSubmit={createProduct}>
              <h3>Add a product</h3>
              <label className="label">Product name<input className="field" name="name" required maxLength={120} /></label>
              <div className="form-row">
                <label className="label">Category<input className="field" name="category" required /></label>
                <label className="label">Emoji<input className="field" name="emoji" defaultValue="📦" /></label>
              </div>
              <label className="label">Description<textarea className="field" name="description" required /></label>
              <div className="form-row">
                <label className="label">Price (৳)<input className="field" name="price" type="number" min="0" step="1" required /></label>
                <label className="label">Stock<input className="field" name="stock" type="number" min="0" step="1" required /></label>
              </div>
              <button className="btn btn-primary" type="submit">Add product</button>
            </form>

            <div className="stack inventory-list">
              {visibleProducts.map((product) => (
                <form className="inventory-row" key={product.id} onSubmit={(event) => updateProduct(event, product)}>
                  <div className="inventory-title">
                    <strong>{product.emoji} {product.name}</strong>
                    <span className={product.isActive ? 'status-pill' : 'status-pill status-muted'}>
                      {product.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <label className="label">Product name<input className="field" name="name" defaultValue={product.name} required maxLength={120} /></label>
                  <div className="form-row">
                    <label className="label">Category<input className="field" name="category" defaultValue={product.category} required maxLength={60} /></label>
                    <label className="label">Emoji<input className="field" name="emoji" defaultValue={product.emoji} maxLength={8} /></label>
                  </div>
                  <label className="label">Description<textarea className="field" name="description" defaultValue={product.description} required maxLength={3000} /></label>
                  <input type="hidden" name="color" value={product.color} />
                  <div className="form-row">
                    <label className="label">Price<input className="field" name="price" type="number" min="0" defaultValue={product.price} required /></label>
                    <label className="label">Stock<input className="field" name="stock" type="number" min="0" defaultValue={product.stock} required /></label>
                  </div>
                  <label className="check-row"><input type="checkbox" name="isActive" defaultChecked={product.isActive} /> Show in shop</label>
                  <div className="button-row">
                    <button className="btn btn-soft btn-sm" type="submit">Save product</button>
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => removeProduct(product)}>Remove</button>
                  </div>
                </form>
              ))}
              {demoMode && data.products.length > visibleProducts.length && (
                <p className="muted">Showing first {visibleProducts.length} of {data.products.length} demo products in the editor.</p>
              )}
            </div>
          </section>

          <section className="portal-card">
            <h2>Order workflow</h2>
            {data.orders.length === 0 ? (
              <p className="muted">No orders yet.</p>
            ) : (
              <div className="stack">
                {data.orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-card-head">
                      <div>
                        <strong>#{order.id} · {order.customer}</strong>
                        <div className="muted">
                          {order.phone} · {order.address} · {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <span className={['CANCELLED', 'REFUNDED'].includes(order.status) ? 'status-pill status-muted' : 'status-pill'}>
                        {order.status}
                      </span>
                    </div>
                    <p className="muted">
                      {order.items.map((item) => `${item.product.emoji || ''} ${item.product.name} × ${item.quantity}`).join(' · ')}
                    </p>
                    <div className="order-card-head">
                      <strong>{formatPrice(order.total)}</strong>
                      <button className="btn btn-soft btn-sm" type="button" onClick={() => openTrack(order.id)}>
                        Track
                      </button>
                    </div>
                    {(NEXT[String(order.status).toUpperCase()] || []).length > 0 && (
                      <form
                        className="form-row order-action"
                        onSubmit={(event) => {
                          event.preventDefault();
                          updateOrderStatus(order, new FormData(event.currentTarget).get('status'));
                        }}
                      >
                        <select className="field" name="status" defaultValue="" required>
                          <option value="" disabled>Change status</option>
                          {NEXT[String(order.status).toUpperCase()].map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                        <button className="btn btn-soft btn-sm" type="submit">Update</button>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="portal-card">
            <h2>Returns</h2>
            {data.returns.length === 0 ? (
              <p className="muted">No return requests.</p>
            ) : (
              <div className="stack">
                {data.returns.map((item) => (
                  <article className="order-card" key={item.id}>
                    <div className="order-card-head">
                      <strong>Return #{item.id} · Order #{item.order.id}</strong>
                      <span className={['REJECTED', 'REFUNDED'].includes(item.status) ? 'status-pill status-muted' : 'status-pill'}>
                        {item.status}
                      </span>
                    </div>
                    <p>{item.reason}</p>
                    <p className="muted">{item.order.customer} · {formatPrice(item.order.total)}</p>
                    {item.status === 'PENDING' && (
                      <div className="button-row">
                        <button className="btn btn-soft btn-sm" type="button" onClick={() => handleReturnAction(item, 'APPROVE')}>Approve</button>
                        <button className="btn btn-outline btn-sm" type="button" onClick={() => handleReturnAction(item, 'REJECT')}>Reject</button>
                      </div>
                    )}
                    {item.status === 'APPROVED' && (
                      <button className="btn btn-primary btn-sm" type="button" onClick={() => handleReturnAction(item, 'REFUND')}>
                        Record refund &amp; restock
                      </button>
                    )}
                    {item.status === 'REFUNDED' && (
                      <p className="muted">Refund marked; no card payment was processed. Stock restored.</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="portal-card">
            <h2>Customers &amp; roles</h2>
            <div className="stack">
              {data.customers.map((customer) => (
                <div className="customer-row" key={customer.id}>
                  <div>
                    <strong>{customer.name}</strong>
                    <div className="muted">{customer.email} · {customer.phone || 'No phone'}</div>
                  </div>
                  <select
                    aria-label={`Role for ${customer.name}`}
                    className="field role-select"
                    value={customer.role}
                    onChange={(event) => updateCustomerRole(customer, event.target.value)}
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className="portal-card">
            <h2>Reports</h2>
            <h3>Orders by status</h3>
            <div className="report-list">
              {Object.entries(data.statusCounts).map(([status, count]) => (
                <div key={status}><span>{status}</span><strong>{count}</strong></div>
              ))}
            </div>
            <h3>Best-selling products</h3>
            {data.topProducts.length ? (
              <ol className="top-products">
                {data.topProducts.map(({ product, quantity }, idx) => (
                  <li key={product?.id || idx}>{product?.name || 'Removed product'} <strong>× {quantity}</strong></li>
                ))}
              </ol>
            ) : (
              <p className="muted">Sales data will appear after orders.</p>
            )}
            <p className="muted">Revenue uses recorded order totals and excludes cancelled/refunded orders. Card payments are not processed.</p>
          </section>

          <section className="portal-card">
            <h2>Shop settings</h2>
            <form className="portal-form" onSubmit={saveSettings}>
              <label className="label">
                Shop name
                <input className="field" name="storeName" defaultValue={data.settings?.storeName || 'Shopmate'} maxLength={100} required />
              </label>
              <label className="label">
                ChatterMate HTTPS widget URL (optional)
                <input className="field" name="chatterMateUrl" type="url" defaultValue={data.settings?.chatterMateUrl || ''} placeholder="https://chattermate.ai/..." />
              </label>
              <p className="muted">
                The built-in ChatterMate widget loader is active on all pages
                {chatStatus?.widget?.agentId ? ` (${chatStatus.widget.agentId})` : ''}.
                Never put API keys or secrets in this public URL field.
              </p>
              <button className="btn btn-primary" type="submit">Save settings</button>
            </form>
            <div className="muted" style={{ marginTop: 16, display: 'grid', gap: 8 }}>
              <div>
                <strong>Browser widget:</strong>{' '}
                {chatStatus?.widget?.enabled ? 'Active (chattermate.ai/widget/v1/loader.js)' : 'Checking…'}
              </div>
              <div>
                <strong>Server API (/api/chat):</strong>{' '}
                {chatStatus?.api?.configured
                  ? `Configured (${chatStatus.api.baseUrl}${chatStatus.api.chatPath})`
                  : 'Not configured — add CHATTERMATE_API_KEY in .env'}
              </div>
              {!demoMode && chatStatus?.api?.configured && (
                <div>
                  <button className="btn btn-soft btn-sm" type="button" onClick={testChatterMateApi} disabled={testingChat}>
                    {testingChat ? 'Testing…' : 'Test API connection'}
                  </button>
                </div>
              )}
              {chatTestNote && <p style={{ margin: 0 }}>{chatTestNote}</p>}
            </div>
          </section>
        </div>
      </main>
      <TrackOrderDialog open={trackOpen} initialOrderId={trackOrderId} onClose={() => setTrackOpen(false)} />
    </>
  );
}
