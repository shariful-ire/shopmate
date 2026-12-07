import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  try {
    const products = await db.product.findMany({ orderBy: { id: 'asc' } });
    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    return NextResponse.json(
      { error: 'Database is not reachable. Check DATABASE_URL.' },
      { status: 500 }
    );
  }
}

// export const dynamic = 'force-dynamic';

