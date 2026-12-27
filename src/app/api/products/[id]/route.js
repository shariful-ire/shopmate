import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { demoProducts } from '../../../../lib/demo-products';

export async function GET(_request, { params }) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  try {
    const product = await db.product.findFirst({ where: { id, isActive: true } });
    if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    return NextResponse.json({ product }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (error) {
    console.error('GET /api/products/[id] failed:', error?.code || error?.name || 'unknown');
    const product = demoProducts.find((item) => item.id === id);
    if (product) return NextResponse.json({ product, demoMode: true }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
}
