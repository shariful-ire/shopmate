'use client';

import { demoProducts } from './demo-products';

const STATE_KEY = 'shopmate_demo_state_v1';
const ROLE_KEY = 'shopmate_demo_role';
const CART_KEY = 'shopmate_cart';
const STATE_EVENT = 'shopmate:demo-state';

export const DEMO_ROLES = [
  { id: 'jane', label: 'Jane (Customer)', role: 'CUSTOMER', userId: 101 },
  { id: 'alex', label: 'Alex (Staff Admin)', role: 'ADMIN', userId: 102 },
  { id: 'guest', label: 'Guest Shopper', role: 'GUEST', userId: null },
];

const INITIAL_USERS = [
  {
    id: 101,
    name: 'Jane Rahman',
    email: 'jane@shopmate.local',
    phone: '+880 1711-000101',
    role: 'CUSTOMER',
    createdAt: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 102,
    name: 'Alex Karim',
    email: 'alex@shopmate.local',
    phone: '+880 1711-000102',
    role: 'ADMIN',
    createdAt: '2026-11-01T08:30:00.000Z',
  },
  {
    id: 103,
    name: 'Nadia Chowdhury',
    email: 'nadia@shopmate.local',
    phone: '+880 1711-000103',
    role: 'CUSTOMER',
    createdAt: '2026-11-28T11:20:00.000Z',
  },
];

const INITIAL_ORDERS = [
  {
    id: 1001,
    customer: 'Jane Rahman',
    phone: '+880 1711-000101',
    address: 'House 14, Road 7, Dhanmondi, Dhaka',
    total: 15600,
    status: 'DELIVERED',
    createdAt: '2026-12-18T10:15:00.000Z',
    userId: 101,
    items: [
      { id: 1, productId: 9001, quantity: 1, price: 12800 },
      { id: 2, productId: 9006, quantity: 1, price: 2800 },
    ],
  },
  {
    id: 1002,
    customer: 'Jane Rahman',
    phone: '+880 1711-000101',
    address: 'House 14, Road 7, Dhanmondi, Dhaka',
    total: 5400,
    status: 'SHIPPED',
    createdAt: '2026-12-23T14:40:00.000Z',
    userId: 101,
    items: [{ id: 3, productId: 9005, quantity: 1, price: 5400 }],
  },
  {
    id: 1003,
    customer: 'Jane Rahman',
    phone: '+880 1711-000101',
    address: 'House 14, Road 7, Dhanmondi, Dhaka',
    total: 8400,
    status: 'CONFIRMED',
    createdAt: '2026-12-26T09:05:00.000Z',
    userId: 101,
    items: [{ id: 4, productId: 9002, quantity: 2, price: 4200 }],
  },
  {
    id: 1004,
    customer: 'Rafiq Hasan',
    phone: '+880 1812-000204',
    address: 'Flat 4B, Banani Road 11, Dhaka',
    total: 11700,
    status: 'PENDING',
    createdAt: '2026-12-27T07:50:00.000Z',
    userId: null,
    items: [
      { id: 5, productId: 9003, quantity: 1, price: 7600 },
      { id: 6, productId: 9007, quantity: 1, price: 4100 },
    ],
  },
  {
    id: 1005,
    customer: 'Nadia Chowdhury',
    phone: '+880 1711-000103',
    address: 'Sector 4, Uttara, Dhaka',
    total: 3200,
    status: 'DELIVERED',
    createdAt: '2026-12-19T16:25:00.000Z',
    userId: 103,
    items: [{ id: 7, productId: 9004, quantity: 1, price: 3200 }],
  },
];

const INITIAL_RETURNS = [
  {
    id: 201,
    orderId: 1005,
    status: 'PENDING',
    reason: 'Size ran slightly large, would like to return it.',
    decision: null,
    refundedAt: null,
    restockedAt: null,
    createdAt: '2026-12-24T12:10:00.000Z',
  },
];

const INITIAL_SETTINGS = {
  id: 1,
  storeName: 'Shopmate',
  chatterMateUrl: '',
};

export function createInitialDemoState() {
  return {
    products: demoProducts.map((product) => ({ ...product })),
    users: INITIAL_USERS.map((user) => ({ ...user })),
    orders: INITIAL_ORDERS.map((order) => ({ ...order, items: order.items.map((item) => ({ ...item })) })),
    returns: INITIAL_RETURNS.map((item) => ({ ...item })),
    settings: { ...INITIAL_SETTINGS },
    nextProductId: 9400,
    nextOrderId: 1006,
    nextOrderItemId: 8,
    nextReturnId: 202,
  };
}

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STATE_EVENT));
  }
}

export function subscribeDemoState(listener) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event) => {
    if (!event.key || event.key === STATE_KEY || event.key === ROLE_KEY || event.key === CART_KEY) {
      listener();
    }
  };
  window.addEventListener(STATE_EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(STATE_EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function readDemoRole() {
  if (typeof window === 'undefined') return 'jane';
  try {
    const saved = window.localStorage.getItem(ROLE_KEY);
    if (DEMO_ROLES.some((entry) => entry.id === saved)) return saved;
  } catch {
    // Ignore storage read failures.
  }
  return 'jane';
}

export function writeDemoRole(roleId) {
  if (typeof window === 'undefined') return;
  const next = DEMO_ROLES.some((entry) => entry.id === roleId) ? roleId : 'jane';
  try {
    window.localStorage.setItem(ROLE_KEY, next);
  } catch {
    // Ignore storage write failures.
  }
  emitChange();
}

export function getDemoRoleMeta(roleId) {
  return DEMO_ROLES.find((entry) => entry.id === roleId) || DEMO_ROLES[0];
}

export function readDemoState() {
  if (typeof window === 'undefined') return createInitialDemoState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
      return createInitialDemoState();
    }
    return {
      ...createInitialDemoState(),
      ...parsed,
    };
  } catch {
    return createInitialDemoState();
  }
}

export function writeDemoState(nextState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write failures.
  }
  emitChange();
}

export function updateDemoState(updater) {
  const current = readDemoState();
  const next = updater(current);
  writeDemoState(next);
  return next;
}

export function readCart() {
  if (typeof window === 'undefined') return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeCart(cart) {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(cart);
  try {
    if (window.localStorage.getItem(CART_KEY) === serialized) return;
    window.localStorage.setItem(CART_KEY, serialized);
  } catch {
    // Ignore storage write failures.
  }
  emitChange();
}

export function getActiveDemoUser(state, roleId) {
  const meta = getDemoRoleMeta(roleId);
  if (!meta.userId) return null;
  return state.users.find((user) => user.id === meta.userId) || null;
}

export function hydrateOrder(order, state) {
  const productMap = new Map(state.products.map((product) => [product.id, product]));
  const returnRequest = state.returns.find((item) => item.orderId === order.id) || null;
  return {
    ...order,
    items: (order.items || []).map((item) => {
      const product = productMap.get(item.productId);
      return {
        ...item,
        product: product
          ? { id: product.id, name: product.name, emoji: product.emoji }
          : { id: item.productId, name: 'Removed product', emoji: '📦' },
      };
    }),
    returnRequest,
  };
}

export function buildStudioSnapshot(state) {
  const orders = [...state.orders]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((order) => hydrateOrder(order, state));
  const products = [...state.products].sort((a, b) => a.id - b.id);
  const customers = [...state.users].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const productMap = new Map(products.map((product) => [product.id, product]));
  const orderMap = new Map(orders.map((order) => [order.id, order]));

  const returns = [...state.returns]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((item) => ({
      ...item,
      order: orderMap.get(item.orderId) || { id: item.orderId, customer: 'Customer', total: 0, status: 'UNKNOWN', items: [] },
    }));

  const statusCounts = {};
  const salesMap = new Map();
  let revenue = 0;

  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    if (!['CANCELLED', 'REFUNDED'].includes(order.status)) {
      revenue += order.total;
      for (const item of order.items) {
        salesMap.set(item.productId, (salesMap.get(item.productId) || 0) + item.quantity);
      }
    }
  }

  const topProducts = Array.from(salesMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([productId, quantity]) => ({ product: productMap.get(productId), quantity }));

  return {
    orders,
    products,
    customers,
    returns,
    settings: state.settings,
    statusCounts,
    totalOrders: orders.length,
    revenue,
    lowStock: products.filter((product) => product.stock <= 5),
    topProducts,
  };
}

export function placeDemoOrder({ customer, phone, address, cartLines, roleId }) {
  const cleanCustomer = String(customer || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanAddress = String(address || '').trim();
  if (!cleanCustomer || !cleanPhone || !cleanAddress) {
    throw new Error('Name, phone and address are required.');
  }
  if (!cartLines.length) {
    throw new Error('Your bag is empty.');
  }

  let createdOrder = null;
  updateDemoState((state) => {
    const products = state.products.map((product) => ({ ...product }));
    const productMap = new Map(products.map((product) => [product.id, product]));
    let total = 0;
    const items = [];
    let nextItemId = state.nextOrderItemId || 100;

    for (const line of cartLines) {
      const product = productMap.get(line.id);
      if (!product || !product.isActive) {
        throw new Error('A product in your bag is no longer available.');
      }
      if (product.stock < line.quantity) {
        throw new Error('Not enough stock for ' + product.name + '.');
      }
      product.stock -= line.quantity;
      total += product.price * line.quantity;
      items.push({ id: nextItemId++, productId: product.id, quantity: line.quantity, price: product.price });
    }

    const activeUser = getActiveDemoUser(state, roleId);
    createdOrder = {
      id: state.nextOrderId || 1006,
      customer: cleanCustomer,
      phone: cleanPhone,
      address: cleanAddress,
      total,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      userId: activeUser ? activeUser.id : null,
      items,
    };

    return {
      ...state,
      products,
      orders: [createdOrder, ...state.orders],
      nextOrderId: createdOrder.id + 1,
      nextOrderItemId: nextItemId,
    };
  });

  writeCart({});
  return createdOrder;
}

export function normalizeOrderLookup(raw) {
  const digits = String(raw || '').trim().replace(/^#/, '');
  const id = Number(digits);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const ORDER_STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
