import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const storeName = String(body?.storeName || '').trim();
  const chatterMateUrl = String(body?.chatterMateUrl || '').trim();
  if (storeName.length < 2 || storeName.length > 100) return NextResponse.json({ error: 'Enter a valid shop name.' }, { status: 400 });
  if (chatterMateUrl) {
    let parsed;
    try { parsed = new URL(chatterMateUrl); } catch { return NextResponse.json({ error: 'Enter a valid HTTPS ChatterMate URL.' }, { status: 400 }); }
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password || chatterMateUrl.length > 500) return NextResponse.json({ error: 'ChatterMate URL must use HTTPS and cannot include credentials.' }, { status: 400 });
    if (Array.from(parsed.searchParams.keys()).some((key) => /api.?key|token|secret|password/i.test(key))) return NextResponse.json({ error: 'Do not put API keys or secrets in the public widget URL.' }, { status: 400 });
  }
  const settings = await db.storeSettings.upsert({ where: { id: 1 }, create: { id: 1, storeName, chatterMateUrl: chatterMateUrl || null }, update: { storeName, chatterMateUrl: chatterMateUrl || null } });
  return NextResponse.json({ settings });
}
