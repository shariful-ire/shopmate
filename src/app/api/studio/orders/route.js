import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

const transitions = { PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PACKED', 'CANCELLED'], PACKED: ['SHIPPED'], SHIPPED: ['DELIVERED'], DELIVERED: [], CANCELLED: [] };

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const id = Number(body?.id); const status = String(body?.status || '').toUpperCase();
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid order.' }, { status: 400 });
  try {
    const order = await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!current || !transitions[String(current.status).toUpperCase()]?.includes(status)) throw new Error('INVALID_TRANSITION');
      const changed = await tx.order.updateMany({ where: { id, status: current.status }, data: { status } });
      if (!changed.count) throw new Error('INVALID_TRANSITION');
      if (status === 'CANCELLED') {
        for (const item of current.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
      return tx.order.findUnique({ where: { id } });
    });
    return NextResponse.json({ order });
  } catch (error) {
    if (error.message === 'INVALID_TRANSITION') return NextResponse.json({ error: 'That order status change is not allowed.' }, { status: 409 });
    console.error('PATCH /api/studio/orders failed:', error);
    return NextResponse.json({ error: 'Could not update the order.' }, { status: 500 });
  }
}
