import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: { select: { name: true, emoji: true } } } }, returnRequest: true },
  });
  return NextResponse.json({ orders });
}
