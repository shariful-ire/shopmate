import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const id = Number(body?.id); const action = String(body?.action || '').toUpperCase();
  if (!Number.isInteger(id) || !['APPROVE', 'REJECT', 'REFUND'].includes(action)) return NextResponse.json({ error: 'Invalid return action.' }, { status: 400 });
  try {
    const result = await db.$transaction(async (tx) => {
      const requestRow = await tx.returnRequest.findUnique({ where: { id }, include: { order: { include: { items: true } } } });
      if (!requestRow) throw new Error('NOT_FOUND');
      if (action === 'APPROVE' || action === 'REJECT') {
        const updated = await tx.returnRequest.updateMany({ where: { id, status: 'PENDING' }, data: { status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED', decision: action === 'APPROVE' ? 'Approved by store' : 'Rejected by store' } });
        if (!updated.count) throw new Error('INVALID_STATE');
        return tx.returnRequest.findUnique({ where: { id } });
      }
      if (requestRow.status !== 'APPROVED' || requestRow.refundedAt) throw new Error('INVALID_STATE');
      const now = new Date();
      const updated = await tx.returnRequest.updateMany({ where: { id, status: 'APPROVED', refundedAt: null }, data: { status: 'REFUNDED', refundedAt: now, restockedAt: now, decision: 'Refund recorded; no card payment was processed by ShopMate.' } });
      if (!updated.count) throw new Error('INVALID_STATE');
      for (const item of requestRow.order.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      await tx.order.update({ where: { id: requestRow.orderId }, data: { status: 'REFUNDED' } });
      return tx.returnRequest.findUnique({ where: { id } });
    });
    return NextResponse.json({ returnRequest: result });
  } catch (error) {
    if (error.message === 'NOT_FOUND') return NextResponse.json({ error: 'Return request not found.' }, { status: 404 });
    if (error.message === 'INVALID_STATE') return NextResponse.json({ error: 'This return request has already been handled or is not ready for that action.' }, { status: 409 });
    console.error('PATCH /api/studio/returns failed:', error);
    return NextResponse.json({ error: 'Could not update the return request.' }, { status: 500 });
  }
}
