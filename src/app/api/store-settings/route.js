import { NextResponse, connection } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  await connection();
  // Older generated Prisma clients may not contain the StoreSettings delegate.
  // Keep the public storefront usable while the client is regenerated.
  try {
    const settingsDelegate = db.storeSettings;
    if (!settingsDelegate?.findUnique) return NextResponse.json({ storeName: 'ShopMate', chatterMateUrl: null, persisted: false });
    const settings = await settingsDelegate.findUnique({ where: { id: 1 }, select: { storeName: true, chatterMateUrl: true } });
    return NextResponse.json({ storeName: settings?.storeName || 'ShopMate', chatterMateUrl: settings?.chatterMateUrl || null, persisted: true });
  } catch (error) {
    console.error('GET /api/store-settings failed:', error?.code || error?.name || 'unknown');
    return NextResponse.json({ storeName: 'ShopMate', chatterMateUrl: null, persisted: false });
  }
}
