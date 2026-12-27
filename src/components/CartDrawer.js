'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function CartDrawer({
  open,
  onClose,
  lines,
  total,
  onChangeQuantity,
  onPlaceOrder,
  onTrackOrder,
  defaultCustomer = '',
  defaultPhone = '',
  demoMode = false,
}) {
  const [customer, setCustomer] = useState(null);
  const [phone, setPhone] = useState(null);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const buyerName = customer ?? defaultCustomer;
  const buyerPhone = phone ?? defaultPhone;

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
      const order = await onPlaceOrder({ customer: buyerName, phone: buyerPhone, address });
      setReceipt(order);
      setCustomer(null);
      setPhone(null);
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
          <h2>Your cart</h2>
          <button type="button" className="icon-x" onClick={onClose}>Close</button>
        </div>

        {showReceipt ? (
          <div className="receipt">
            <p className="eyebrow">Order placed</p>
            <h3>#{receipt.id}</h3>
            <p>{formatPrice(receipt.total)} · {demoMode ? 'saved in demo store' : 'stock updated in the database'}</p>
            <p className="muted" style={{ marginTop: 8 }}>No card was charged. This is a demo checkout.</p>
            <div className="button-row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
              {onTrackOrder && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const orderId = receipt.id;
                    setReceipt(null);
                    onClose();
                    onTrackOrder(orderId);
                  }}
                >
                  Track #{receipt.id}
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => { setReceipt(null); onClose(); }}
              >
                Keep shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            {lines.length === 0 && <p className="muted">Your cart is empty.</p>}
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
                <input id="buyer-name" className="field" value={buyerName} onChange={(event) => setCustomer(event.target.value)} required />
                <label className="label" htmlFor="buyer-phone">Phone</label>
                <input id="buyer-phone" className="field" type="tel" value={buyerPhone} onChange={(event) => setPhone(event.target.value)} required />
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
