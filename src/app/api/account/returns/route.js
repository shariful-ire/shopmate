import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const orderId = Number(body?.orderId);
  const reason = String(body?.reason || '').trim();
  if (!Number.isInteger(orderId) || reason.length < 5 || reason.length > 1000) {
    return NextResponse.json({ error: 'Choose an order and enter a return reason.' }, { status: 400 });
  }
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  if (!['SHIPPED', 'DELIVERED'].includes(String(order.status).toUpperCase())) {
    return NextResponse.json({ error: 'Returns are available only for shipped or delivered orders.' }, { status: 409 });
  }
  try {
    const returnRequest = await db.returnRequest.create({ data: { orderId, reason } });
    return NextResponse.json({ returnRequest }, { status: 201 });
  } catch (error) {
    if (error?.code === 'P2002') return NextResponse.json({ error: 'A return request already exists for this order.' }, { status: 409 });
    console.error('POST /api/account/returns failed:', error);
    return NextResponse.json({ error: 'Could not submit the return request.' }, { status: 500 });
  }
}
