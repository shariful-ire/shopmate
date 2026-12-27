import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { createSession, hashPassword, isValidEmail, normalizeEmail, setSessionCookie } from '../../../../lib/auth';

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const name = String(body?.name || '').trim();
  const email = normalizeEmail(body?.email);
  const phone = String(body?.phone || '').trim();
  const password = String(body?.password || '');
  if (name.length < 2 || name.length > 100 || email.length > 254 || !isValidEmail(email) || password.length < 12 || password.length > 128 || phone.length > 40) {
    return NextResponse.json({ error: 'Enter a name, valid email and password of at least 12 characters.' }, { status: 400 });
  }
  try {
    const user = await db.user.create({ data: { name, email, phone, passwordHash: await hashPassword(password) } });
    const { token, expiresAt } = await createSession(user.id);
    const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } }, { status: 201 });
    setSessionCookie(response, token, expiresAt);
    return response;
  } catch (error) {
    if (error?.code === 'P2002') return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    console.error('POST /api/auth/register failed:', error);
    return NextResponse.json({ error: 'Could not create the account.' }, { status: 500 });
  }
}
