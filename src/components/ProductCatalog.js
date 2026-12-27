'use client';

import { useMemo, useState } from 'react';
import { formatPrice } from '../lib/format';

export default function ProductCatalog({ products, cart, onAdd }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('featured');
  const [showCount, setShowCount] = useState(24);
  const categories = useMemo(
    () => ['All'].concat(Array.from(new Set(products.map((product) => product.category)))),
    [products]
  );
  const search = query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const searchable = [product.name, product.category, product.description].join(' ').toLowerCase();
    const matchesSearch = searchable.indexOf(search) !== -1;
    const matchesPrice = priceRange === 'all' || (priceRange === 'under25' && product.price < 2500) || (priceRange === 'under50' && product.price < 5000) || (priceRange === 'over50' && product.price >= 5000);
    const matchesAvailability = availability === 'all' || (availability === 'in' && product.stock > 0) || (availability === 'out' && product.stock < 1);
    return matchesCategory && matchesSearch && matchesPrice && matchesAvailability;
  });
  const visible = [...filtered].sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : a.id - b.id).slice(0, showCount);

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
      <div className="catalog-filters">
        <select className="field" value={priceRange} onChange={(event) => { setPriceRange(event.target.value); setShowCount(24); }} aria-label="Filter by price">
          <option value="all">Any price</option><option value="under25">Under ৳2,500</option><option value="under50">Under ৳5,000</option><option value="over50">৳5,000 and above</option>
        </select>
        <select className="field" value={availability} onChange={(event) => { setAvailability(event.target.value); setShowCount(24); }} aria-label="Filter by stock"><option value="all">All availability</option><option value="in">In stock</option><option value="out">Sold out</option></select>
        <select className="field" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>
        <span className="catalog-count">Showing {visible.length} of {filtered.length}</span>
      </div>
      {visible.length === 0 ? (
        <p className="notice">No products match that search.</p>
      ) : (
        <>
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
                  <h3><a className="product-link" href={'/products/' + product.id}>{product.name}</a></h3>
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
        {visible.length < filtered.length && <div className="see-more"><button className="btn btn-primary" type="button" onClick={() => setShowCount((count) => count + 24)}>See more products</button><span>{filtered.length - visible.length} more to explore</span></div>}
        </>
      )}
    </div>
  );
}
