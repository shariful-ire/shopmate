'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatPrice } from '../lib/format';
import Header from './Header';
import { readCart, readDemoState, writeCart } from '../lib/demo-store';

export default function ProductDetail({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch('/api/products/' + encodeURIComponent(id))
      .then(async (response) => {
        const data = await response.json();
        if (data.demoMode) {
          const found = readDemoState().products.find((item) => String(item.id) === String(id));
          if (found) { setProduct(found); return; }
        }
        if (!response.ok) throw new Error(data.error || 'Product not found.');
        setProduct(data.product);
      })
      .catch((err) => setError(err.message || 'Could not load product.'));
  }, [id]);

  function addToBag() {
    if (!product || product.stock < 1) return;
    const cart = readCart();
    const quantity = Math.min(Number(cart[product.id] || 0) + 1, product.stock);
    writeCart({ ...cart, [product.id]: quantity });
    setAdded(true);
  }

  return (
    <>
      <Header active="catalog" />
      {error && (
        <main className="portal-wrap">
          <p className="notice notice-error">{error}</p>
          <Link className="btn btn-soft" style={{ marginTop: 12 }} href="/#shop">Back to Catalog</Link>
        </main>
      )}
      {!error && !product && (
        <main className="portal-wrap"><p className="notice">Loading product…</p></main>
      )}
      {!error && product && (
        <main className="portal-wrap product-detail-page">
          <article className="product-detail-card">
            <div className="product-detail-art" style={{ background: product.color + '22' }}>
              <span aria-hidden="true">{product.emoji}</span>
            </div>
            <div>
              <p className="eyebrow">{product.category}</p>
              <h1>{product.name}</h1>
              <p>{product.description}</p>
              <strong className="price detail-price">{formatPrice(product.price)}</strong>
              <p className={product.stock > 0 ? 'stock' : 'stock out'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </p>
              <div className="button-row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" type="button" onClick={addToBag} disabled={product.stock < 1}>
                  {product.stock < 1 ? 'Sold out' : added ? 'Added to cart' : 'Add to cart'}
                </button>
                <Link className="btn btn-soft" href="/#shop">Back to Catalog</Link>
              </div>
              {added && (
                <p className="success-note" style={{ marginTop: 12 }}>
                  Added. <Link href="/#shop">Continue shopping</Link> or open your Cart from the Catalog page.
                </p>
              )}
            </div>
          </article>
        </main>
      )}
    </>
  );
}
