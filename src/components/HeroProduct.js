'use client';

import { Sparkles } from 'lucide-react';
import { money } from '@/components/ShopPanels';

export const COLORWAYS = [
  { name: 'Komola', hex: '#f97316' },
  { name: 'Rust', hex: '#c2410c' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Copper', hex: '#b45309' },
  { name: 'Saffron', hex: '#ca8a04' },
  { name: 'Terracotta', hex: '#ea580c' },
];

export default function HeroProduct({ product, colorIndex, onCycle, onPick, onAdd }) {
  const color = COLORWAYS[colorIndex] || COLORWAYS[0];

  if (!product) return null;

  return (
    <section className='relative overflow-hidden rounded-[2rem] bg-[#9a3412] px-7 py-12 text-white shadow-xl shadow-orange-200 sm:px-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:px-16'>
      <style>{
        `@keyframes shopmate-pop { from { transform: scale(0.94) rotate(-2deg); } to { transform: none; } }
        @keyframes shopmate-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .shopmate-pop { animation: shopmate-pop 0.45s ease; }
        .shopmate-float { animation: shopmate-float 5.5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .shopmate-pop, .shopmate-float { animation: none; }
        }`
      }</style>
      <div>
        <div className='mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold'>
          <Sparkles size={14} />
          CLICK THE HEADPHONES. EVERY CLICK CHANGES THE COLOR.
        </div>
        <h1 className='text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl'>
          Find your next
          <span className='block text-orange-200'>favorite thing.</span>
        </h1>
        <p className='mt-5 max-w-md text-sm leading-7 text-orange-50 sm:text-base'>
          {product.name} is finished in {color.name}. Click the shell to walk the komola colorways, then add the one you want.
        </p>
        <div className='mt-8 flex flex-wrap gap-3'>
          <button type='button' onClick={onAdd} className='rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#9a3412] transition hover:bg-orange-50'>
            Add this finish · {money(product.price)}
          </button>
          <button type='button' onClick={onCycle} className='rounded-xl border border-white/30 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10'>
            Next color
          </button>
        </div>
      </div>
      <div className='mt-10 lg:mt-0'>
        <button
          type='button'
          onClick={onCycle}
          aria-label={'Change hero color. Current finish ' + color.name}
          className='shopmate-float relative mx-auto block h-80 w-full max-w-md overflow-hidden rounded-[2rem] border border-white/15 bg-white/10'
        >
          <img src={product.image} alt='' className='h-full w-full object-cover' />
          <span
            key={color.name}
            className='shopmate-pop absolute inset-0 mix-blend-multiply'
            style={{ background: color.hex, opacity: 0.62 }}
          />
          <span className='absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-black text-[#9a3412]'>
            {color.name}
          </span>
        </button>
        <div className='mt-4 flex justify-center gap-2' role='group' aria-label='Colorways'>
          {COLORWAYS.map((item, index) => (
            <button
              key={item.name}
              type='button'
              aria-label={item.name}
              onClick={() => onPick(index)}
              className={'h-6 w-6 rounded-full border-2 border-white ' + (index === colorIndex ? 'ring-2 ring-white' : '')}
              style={{ background: item.hex }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
