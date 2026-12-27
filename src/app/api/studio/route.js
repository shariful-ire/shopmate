import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../lib/auth';
import { db } from '../../../lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const [orders, products, customers, returns, settings, topItems, totalOrders, revenueTotal, statusRows] = await Promise.all([
    db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { items: { include: { product: { select: { name: true, emoji: true } } } }, returnRequest: true } }),
    db.product.findMany({ orderBy: { id: 'asc' } }),
    db.user.findMany({ orderBy: { createdAt: 'desc' }, select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true } }),
    db.returnRequest.findMany({ orderBy: { createdAt: 'desc' }, include: { order: { select: { id: true, customer: true, total: true, status: true, items: { include: { product: { select: { name: true, emoji: true } } } } } } } }),
    db.storeSettings.findUnique({ where: { id: 1 } }),
    db.orderItem.groupBy({ by: ['productId'], where: { order: { status: { notIn: ['CANCELLED', 'REFUNDED'] } } }, _sum: { quantity: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 10 }),
    db.order.count(),
    db.order.aggregate({ where: { status: { notIn: ['CANCELLED', 'REFUNDED'] } }, _sum: { total: true } }),
    db.order.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  const productMap = new Map(products.map((product) => [product.id, product]));
  const statusCounts = Object.fromEntries(statusRows.map((row) => [row.status, row._count._all]));
  return NextResponse.json({ orders, products, customers, returns, settings, statusCounts, totalOrders, revenue: revenueTotal._sum.total || 0, lowStock: products.filter((product) => product.stock <= 5), topProducts: topItems.map((item) => ({ product: productMap.get(item.productId), quantity: item._sum.quantity || 0 })) }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
