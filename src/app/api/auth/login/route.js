import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { createSession, normalizeEmail, setSessionCookie, verifyPassword } from '../../../../lib/auth';

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const email = normalizeEmail(body?.email);
  const password = String(body?.password || '');
  if (!email || email.length > 254 || password.length < 1 || password.length > 128) {
    return NextResponse.json({ error: 'Enter your email address and password.' }, { status: 400 });
  }
  try {
    const user = await db.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    }
    const { token, expiresAt } = await createSession(user.id);
    const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
    setSessionCookie(response, token, expiresAt);
    return response;
  } catch (error) {
    console.error('POST /api/auth/login failed:', error?.code || error?.name || 'unknown');
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable because the account database could not be reached.' }, { status: 503 });
  }
}
