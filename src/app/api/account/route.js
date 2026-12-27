import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../lib/auth';
import { db } from '../../../lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const name = String(body?.name || '').trim();
  const phone = String(body?.phone || '').trim();
  if (name.length < 2 || name.length > 100 || phone.length > 40) {
    return NextResponse.json({ error: 'Enter a valid name and phone number.' }, { status: 400 });
  }
  const updated = await db.user.update({ where: { id: user.id }, data: { name, phone }, select: { id: true, name: true, email: true, phone: true, role: true } });
  return NextResponse.json({ user: updated });
}
