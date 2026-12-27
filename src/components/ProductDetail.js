'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function ProductDetail({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch('/api/products/' + encodeURIComponent(id)).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Product not found.');
      setProduct(data.product);
    }).catch((err) => setError(err.message || 'Could not load product.'));
  }, [id]);

  function addToBag() {
    if (!product || product.stock < 1) return;
    let cart = {};
    try { cart = JSON.parse(localStorage.getItem('shopmate_cart') || '{}'); } catch { cart = {}; }
    const quantity = Math.min(Number(cart[product.id] || 0) + 1, product.stock);
    localStorage.setItem('shopmate_cart', JSON.stringify({ ...cart, [product.id]: quantity }));
    setAdded(true);
  }

  if (error) return <main className="portal-wrap"><p className="notice notice-error">{error}</p><a className="btn btn-soft" href="/#shop">Back to shop</a></main>;
  if (!product) return <main className="portal-wrap"><p className="notice">Loading product…</p></main>;
  return <main className="portal-wrap product-detail-page"><header className="portal-top"><a className="brand" href="/">ShopMate</a><a className="btn btn-soft" href="/#shop">Shop all</a></header><article className="product-detail-card"><div className="product-detail-art" style={{ background: product.color + '22' }}><span aria-hidden="true">{product.emoji}</span></div><div><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><p>{product.description}</p><strong className="price detail-price">{formatPrice(product.price)}</strong><p className={product.stock > 0 ? 'stock' : 'stock out'}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p><button className="btn btn-primary" type="button" onClick={addToBag} disabled={product.stock < 1}>{product.stock < 1 ? 'Sold out' : added ? 'Added to bag' : 'Add to bag'}</button>{added && <p className="success-note">Added. <a href="/#shop">Continue shopping</a> or open your bag from the shop.</p>}</div></article></main>;
}
