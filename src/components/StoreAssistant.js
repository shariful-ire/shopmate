'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatPrice } from '../lib/format';

function answerQuestion(question, products) {
  const text = question.trim().toLowerCase();
  if (!text) return 'Ask me about a product, price, category, or stock availability.';
  const product = products.find((item) => text.includes(item.name.toLowerCase()) || item.name.toLowerCase().split(' ').some((word) => word.length > 3 && text.includes(word)));
  if (product) {
    if (text.includes('stock') || text.includes('available') || text.includes('আছে')) return `${product.name} বর্তমানে ${product.stock > 0 ? `${product.stock}টি stock-এ আছে` : 'out of stock'}।`;
    if (text.includes('price') || text.includes('দাম') || text.includes('cost')) return `${product.name}-এর দাম ${formatPrice(product.price)}।`;
    return `${product.name}: ${product.description} দাম ${formatPrice(product.price)}, এবং ${product.stock > 0 ? `${product.stock}টি available` : 'এখন available নয়'}।`;
  }
  if (text.includes('cheap') || text.includes('কম দাম') || text.includes('budget')) {
    const item = [...products].sort((a, b) => a.price - b.price)[0];
    return item ? `সবচেয়ে কম দামের পণ্যটি হলো ${item.name} — ${formatPrice(item.price)}।` : 'এখন কোনো product data পাওয়া যাচ্ছে না।';
  }
  if (text.includes('audio') || text.includes('headphone') || text.includes('earbud') || text.includes('speaker')) {
    const items = products.filter((item) => item.category.toLowerCase() === 'audio');
    return items.length ? `Audio collection-এ আছে: ${items.map((item) => item.name).join(', ')}।` : 'Audio products এখন পাওয়া যাচ্ছে না।';
  }
  if (text.includes('recommend') || text.includes('suggest') || text.includes('কোনটা')) return 'আপনার budget বা কী কাজে ব্যবহার করবেন সেটা বললে আমি ভালো product সাজেস্ট করতে পারি।';
  return 'আমি product name, price, stock, category বা recommendation সম্পর্কে বলতে পারি। যেমন: “AuraBeat-এর দাম কত?”';
}

export default function StoreAssistant() {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([{ from: 'assistant', text: 'Hi! Ask me anything about the products in this shop.' }]);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' }).then((response) => response.json()).then((data) => setProducts(data.products || [])).catch(() => {});
  }, []);

  const suggestions = useMemo(() => ['What is the cheapest product?', 'Is AuraBeat in stock?', 'Show me audio products'], []);

  function ask(value = question) {
    const prompt = value.trim();
    if (!prompt) return;
    setMessages((current) => [...current, { from: 'user', text: prompt }, { from: 'assistant', text: answerQuestion(prompt, products) }]);
    setQuestion('');
  }

  return <aside className="assistant-widget">
    {open && <section className="assistant-panel" role="dialog" aria-label="Product assistant">
      <div className="assistant-panel-head"><div><span className="footer-kicker">Shopmate assistant</span><strong>Product questions</strong></div><button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">×</button></div>
      <div className="assistant-messages">{messages.map((message, index) => <p key={`${message.from}-${index}`} className={`assistant-message ${message.from}`}>{message.text}</p>)}</div>
      <div className="assistant-suggestions">{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => ask(suggestion)}>{suggestion}</button>)}</div>
      <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); ask(); }}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about a product..." aria-label="Ask about a product" /><button type="submit" aria-label="Send question">→</button></form>
    </section>}
    <button className="btn btn-primary assistant-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>✦ {open ? 'Close assistant' : 'Ask about products'}</button>
  </aside>;
}
