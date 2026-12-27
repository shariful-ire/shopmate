import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { demoProducts } from '../../../lib/demo-products';

export async function GET() {
  try {
    const products = await db.product.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } });
    return NextResponse.json({ products, demoMode: false }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (error) {
    console.error('GET /api/products failed:', error?.code || error?.name || 'unknown');
    return NextResponse.json({ products: demoProducts, demoMode: true }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  }
}

// export const dynamic = 'force-dynamic';

