'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { formatPrice } from '../lib/format';
import {
  ORDER_STEPS,
  getActiveDemoUser,
  hydrateOrder,
  normalizeOrderLookup,
  readDemoRole,
  readDemoState,
  subscribeDemoState,
} from '../lib/demo-store';

export default function TrackOrderDialog({ open, onClose, initialOrderId = '' }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [submittedId, setSubmittedId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [roleId, setRoleId] = useState('jane');
  const [activeUser, setActiveUser] = useState(null);

  useEffect(() => {
    const sync = () => {
      const state = readDemoState();
      const role = readDemoRole();
      setRoleId(role);
      setActiveUser(getActiveDemoUser(state, role));
      setOrders(state.orders.map((order) => hydrateOrder(order, state)));
    };
    sync();
    return subscribeDemoState(sync);
  }, []);

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInitialId, setPrevInitialId] = useState(initialOrderId);
  if (open !== prevOpen || initialOrderId !== prevInitialId) {
    setPrevOpen(open);
    setPrevInitialId(initialOrderId);
    if (open) {
      const seed = initialOrderId ? String(initialOrderId) : '';
      setQuery(seed);
      setSubmittedId(seed ? normalizeOrderLookup(seed) : null);
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    // Fallback light-dismiss for browsers without <dialog closedby>.
    if ('closedBy' in HTMLDialogElement.prototype) return undefined;
    const onPointerDown = (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onPointerDown);
    return () => dialog.removeEventListener('click', onPointerDown);
  }, []);

  const recentIds = orders
    .slice()
    .sort((a, b) => b.id - a.id)
    .slice(0, 5)
    .map((order) => order.id);

  const matchedOrder = submittedId ? orders.find((order) => order.id === submittedId) || null : null;
  const canSeePrivate =
    matchedOrder && (roleId === 'alex' || (activeUser && matchedOrder.userId === activeUser.id));
  const stepIndex = matchedOrder ? ORDER_STEPS.indexOf(matchedOrder.status) : -1;

  function handleSearch(event) {
    event.preventDefault();
    setSubmittedId(normalizeOrderLookup(query));
  }

  return (
    <dialog
      ref={dialogRef}
      className="track-dialog"
      closedby="any"
      aria-labelledby={titleId}
      onClose={() => {
        if (onClose) onClose();
      }}
    >
      <div className="track-dialog-head">
        <div>
          <p className="eyebrow">Order tracking</p>
          <h1 id={titleId} className="track-dialog-title">Track your order</h1>
        </div>
        <form method="dialog">
          <button type="submit" className="icon-x" aria-label="Close track order dialog">Close</button>
        </form>
      </div>

      <form className="track-search-form" onSubmit={handleSearch}>
        <label className="sr-only" htmlFor={inputId}>Order number</label>
        <input
          id={inputId}
          className="field"
          type="text"
          inputMode="numeric"
          placeholder="Enter order ID (e.g. 1001)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
        <button className="btn btn-primary" type="submit">Track</button>
      </form>

      {recentIds.length > 0 && (
        <div className="track-quick">
          <span className="muted">Try:</span>
          {recentIds.map((id) => (
            <button
              key={id}
              type="button"
              className={submittedId === id ? 'chip chip-sm active' : 'chip chip-sm'}
              onClick={() => {
                setQuery(String(id));
                setSubmittedId(id);
              }}
            >
              #{id}
            </button>
          ))}
        </div>
      )}

      {submittedId !== null && !matchedOrder && (
        <p className="notice notice-error">No order found for #{submittedId}. Check the number and try again.</p>
      )}

      {matchedOrder && (
        <div className="track-result">
          <div className="order-card-head">
            <div>
              <strong>Order #{matchedOrder.id}</strong>
              <div className="muted">
                Placed {new Date(matchedOrder.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
            <span className={['CANCELLED', 'REFUNDED'].includes(matchedOrder.status) ? 'status-pill status-muted' : 'status-pill'}>
              {matchedOrder.status}
            </span>
          </div>

          {stepIndex >= 0 ? (
            <ol className="track-steps" aria-label="Order progress">
              {ORDER_STEPS.map((step, index) => (
                <li
                  key={step}
                  className={index <= stepIndex ? (index === stepIndex ? 'track-step current' : 'track-step done') : 'track-step'}
                >
                  <span className="track-dot" aria-hidden="true">{index <= stepIndex ? '✓' : index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="notice">{matchedOrder.status === 'REFUNDED' ? 'This order has been refunded and items restocked.' : 'This order was cancelled.'}</p>
          )}

          <div className="track-items">
            {matchedOrder.items.map((item) => (
              <div key={item.id || `${matchedOrder.id}-${item.productId}`} className="track-item-row">
                <span>{item.product.emoji || '📦'} {item.product.name} × {item.quantity}</span>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
            <div className="track-total-row">
              <span>Total</span>
              <strong>{formatPrice(matchedOrder.total)}</strong>
            </div>
          </div>

          {canSeePrivate ? (
            <p className="muted">
              Delivery for <strong>{matchedOrder.customer}</strong> · {matchedOrder.phone} · {matchedOrder.address}
            </p>
          ) : (
            <p className="muted">
              Recipient: <strong>{matchedOrder.customer.split(' ')[0]}</strong> (contact details hidden — switch to the order owner or Alex to view full address).
            </p>
          )}

          {matchedOrder.returnRequest && (
            <p className="notice">
              Return status: <strong>{matchedOrder.returnRequest.status}</strong>
              {matchedOrder.returnRequest.decision ? ` · ${matchedOrder.returnRequest.decision}` : ''}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
