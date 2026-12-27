import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const id = Number(body?.id); const role = String(body?.role || '').toUpperCase();
  if (!Number.isInteger(id) || !['CUSTOMER', 'ADMIN'].includes(role)) return NextResponse.json({ error: 'Choose Customer or Admin.' }, { status: 400 });
  try {
    const updated = await db.$transaction(async (tx) => {
      const target = await tx.user.findUnique({ where: { id } });
      if (!target) throw new Error('NOT_FOUND');
      if (target.role === 'ADMIN' && role === 'CUSTOMER') {
        const admins = await tx.user.count({ where: { role: 'ADMIN' } });
        if (admins <= 1) throw new Error('LAST_ADMIN');
      }
      return tx.user.update({ where: { id }, data: { role }, select: { id: true, name: true, email: true, phone: true, role: true } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json({ user: updated });
  } catch (error) {
    if (error.message === 'NOT_FOUND') return NextResponse.json({ error: 'Customer not found.' }, { status: 404 });
    if (error.message === 'LAST_ADMIN') return NextResponse.json({ error: 'The last admin cannot be changed to Customer.' }, { status: 409 });
    console.error('PATCH /api/studio/customers failed:', error);
    return NextResponse.json({ error: 'Could not update the user role.' }, { status: 500 });
  }
}
