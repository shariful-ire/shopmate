'use client';

import { useMemo, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function ProductCatalog({ products, cart, onAdd }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const categories = useMemo(
    () => ['All'].concat(Array.from(new Set(products.map((product) => product.category)))),
    [products]
  );
  const search = query.trim().toLowerCase();
  const visible = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const matchesSearch = product.name.toLowerCase().indexOf(search) !== -1;
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <div className="catalog-head">
        <h2>Shop the collection</h2>
        <input
          className="search"
          type="search"
          placeholder="Search products"
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="chips">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            className={name === category ? 'chip active' : 'chip'}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="notice">No products match that search.</p>
      ) : (
        <div className="grid">
          {visible.map((product, i) => {
            const inCart = cart[product.id] || 0;
            const soldOut = product.stock < 1;
            const maxed = inCart >= product.stock;
            let label = 'Add to bag';
            if (soldOut) label = 'Sold out';
            else if (maxed) label = 'Max in bag';
            return (
              <article key={product.id} className="card" style={{ animationDelay: i * 50 + 'ms' }}>
                <div className="card-art" style={{ background: product.color + '22' }}>
                  <span aria-hidden="true">{product.emoji}</span>
                </div>
                <div className="card-body">
                  <span className="card-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="meter" aria-hidden="true">
                    <span style={{ width: Math.min(100, product.stock * 5) + '%' }} />
                  </div>
                  <div className="card-foot">
                    <div>
                      <strong className="price">{formatPrice(product.price)}</strong>
                      <span className={soldOut ? 'stock out' : 'stock'}>
                        {soldOut ? 'Out of stock' : product.stock + ' in stock'}
                      </span>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" disabled={soldOut || maxed} onClick={() => onAdd(product)}>
                      {label}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
