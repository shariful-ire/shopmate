import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CATALOG = [
  { id: 1, name: 'Wireless Headphones Pro', price: 3490, stock: 24 },
  { id: 2, name: 'Minimal Smart Watch', price: 5290, stock: 18 },
  { id: 3, name: 'Everyday Backpack', price: 1890, stock: 32 },
  { id: 4, name: 'Premium Running Shoes', price: 4290, stock: 15 },
  { id: 5, name: 'Modern Desk Lamp', price: 1590, stock: 40 },
  { id: 6, name: 'Classic Camera', price: 8990, stock: 8 },
  { id: 7, name: 'Ceramic Coffee Set', price: 1290, stock: 27 },
  { id: 8, name: 'Everyday Sunglasses', price: 990, stock: 21 },
];

function memory() {
  if (!globalThis.__shopmate) {
    globalThis.__shopmate = {
      stock: Object.fromEntries(CATALOG.map((item) => [item.id, item.stock])),
      orders: [],
    };
  }
  return globalThis.__shopmate;
}

function snapshot() {
  const state = memory();
  return {
    products: CATALOG.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      stock: state.stock[item.id] ?? item.stock,
    })),
    orders: state.orders.slice(0, 8),
    database: process.env.DATABASE_URL ? 'key-saved' : 'memory',
    apiKey: Boolean(process.env.SHOPMATE_API_KEY),
    hint: process.env.DATABASE_URL
      ? 'DATABASE_URL is set, but Prisma is not installed yet. Stock is still in server memory.'
      : 'Add DATABASE_URL and SHOPMATE_API_KEY to .env.local when you want a real database. Until then this API keeps stock in server memory.',
  };
}

export async function GET() {
  return NextResponse.json(snapshot());
}

export async function POST(req) {
  let body = {};
  try {
    body = await req.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const action = body.action || 'checkout';
  const state = memory();

  if (action === 'reset') {
    globalThis.__shopmate = null;
    return NextResponse.json(snapshot());
  }

  if (action === 'restock') {
    const id = Number(body.id);
    const stock = Number(body.stock);
    const known = CATALOG.some((item) => item.id === id);
    if (!known || !Number.isInteger(stock) || stock < 0 || stock > 999) {
      return NextResponse.json({ error: 'Choose a stock number from 0 to 999.' }, { status: 400 });
    }
    state.stock[id] = stock;
    return NextResponse.json(snapshot());
  }

  const name = String(body.customer?.name || '').trim().slice(0, 80);
  const email = String(body.customer?.email || '').trim().slice(0, 120);
  const address = String(body.customer?.address || '').trim().slice(0, 180);
  if (name.length < 2 || !email.includes('@')) {
    return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) {
    return NextResponse.json({ error: 'Your bag is empty.' }, { status: 400 });
  }

  const need = new Map();
  for (const item of items) {
    const id = Number(item.id);
    const quantity = Number(item.quantity);
    if (!CATALOG.some((product) => product.id === id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return NextResponse.json({ error: 'A bag line is not valid.' }, { status: 400 });
    }
    need.set(id, (need.get(id) || 0) + quantity);
  }

  let total = 0;
  for (const [id, quantity] of need) {
    const product = CATALOG.find((item) => item.id === id);
    if ((state.stock[id] ?? 0) < quantity) {
      return NextResponse.json({ error: product.name + ' does not have enough stock.' }, { status: 409 });
    }
    total += product.price * quantity;
  }

  for (const [id, quantity] of need) {
    state.stock[id] -= quantity;
  }

  const order = {
    id: 'SM-' + Date.now().toString().slice(-7),
    customer: name,
    email,
    address,
    total,
    status: 'Processing',
    heroColor: String(body.heroColor || '').slice(0, 40),
    items: Array.from(need.entries()).map(([id, quantity]) => {
      const product = CATALOG.find((item) => item.id === id);
      return { id, name: product.name, quantity, price: product.price };
    }),
  };
  state.orders.unshift(order);
  state.orders = state.orders.slice(0, 20);

  return NextResponse.json({ ...snapshot(), order: { id: order.id, total: order.total } });
}
