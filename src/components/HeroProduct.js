'use client';

import { useState } from 'react';
import { formatPrice } from '../lib/format';

const COLORS = [
  { name: 'Komola', value: '#f97316' },
  { name: 'Rust', value: '#c2410c' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Copper', value: '#b45309' },
  { name: 'Saffron', value: '#ca8a04' },
  { name: 'Coral', value: '#e11d48' },
];

export default function HeroProduct({ product, onAdd }) {
  const [index, setIndex] = useState(0);
  const color = COLORS[index];
  const nextColor = () => setIndex((current) => (current + 1) % COLORS.length);
  const soldOut = product ? product.stock < 1 : true;

  return (
    <section id="top" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">ShopMate Atelier</span>
          <h1>Color you can change with a click.</h1>
          <p className="lead">
            AuraBeat Pro, finished in komola. Click the headphones and the shell
            changes colour every time.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#shop">Shop the collection</a>
            {product && (
              <button type="button" className="btn btn-ghost" disabled={soldOut} onClick={() => onAdd(product)}>
                {soldOut ? 'Sold out' : 'Add this pair · ' + formatPrice(product.price)}
              </button>
            )}
          </div>
          <div className="swatches" role="group" aria-label="Headphone colours">
            {COLORS.map((item, i) => (
              <button
                key={item.value}
                type="button"
                className={i === index ? 'swatch active' : 'swatch'}
                style={{ background: item.value }}
                onClick={() => setIndex(i)}
                aria-label={item.name}
                aria-pressed={i === index}
              />
            ))}
            <span className="swatch-name" aria-live="polite">{color.name}</span>
          </div>
        </div>

        <button type="button" className="hero-stage" onClick={nextColor} aria-label="Change headphone colour">
          <span className="hero-glow" style={{ background: color.value }} />
          <span className="hero-float">
            <svg key={index} className="headphones" viewBox="0 0 240 240" aria-hidden="true">
              <ellipse cx="120" cy="214" rx="70" ry="10" fill="rgba(154,52,18,0.16)" />
              <path d="M48 132 V112 a72 72 0 0 1 144 0 V132" fill="none" stroke={color.value} strokeWidth="16" strokeLinecap="round" />
              <path d="M64 118 c18 -40 40 -58 56 -58" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
              <rect x="28" y="124" width="44" height="72" rx="18" fill={color.value} />
              <rect x="168" y="124" width="44" height="72" rx="18" fill={color.value} />
              <rect x="38" y="138" width="24" height="44" rx="12" fill="#431407" />
              <rect x="178" y="138" width="24" height="44" rx="12" fill="#431407" />
            </svg>
          </span>
          <span className="hero-hint">Click to change colour · {color.name}</span>
        </button>
      </div>
    </section>
  );
}
