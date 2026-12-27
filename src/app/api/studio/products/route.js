import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

async function adminResponse() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  return null;
}

function productFields(body) {
  const name = String(body?.name || '').trim();
  const category = String(body?.category || '').trim();
  const description = String(body?.description || '').trim();
  const price = Number(body?.price);
  const stock = Number(body?.stock);
  const emoji = String(body?.emoji || '📦').trim().slice(0, 8);
  const color = /^#[0-9a-f]{6}$/i.test(String(body?.color || '')) ? body.color : '#f97316';
  if (name.length < 2 || name.length > 120 || !category || category.length > 60 || !description || description.length > 3000 || !Number.isInteger(price) || price < 0 || price > 2147483647 || !Number.isInteger(stock) || stock < 0 || stock > 2147483647) return null;
  return { name, category, description, price, stock, emoji, color, isActive: body?.isActive !== false };
}

export async function POST(request) {
  const denied = await adminResponse(); if (denied) return denied;
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const data = productFields(body);
  if (!data) return NextResponse.json({ error: 'Complete all product fields with a valid price and stock.' }, { status: 400 });
  const product = await db.product.create({ data });
  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(request) {
  const denied = await adminResponse(); if (denied) return denied;
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const id = Number(body?.id);
  const data = productFields(body);
  if (!Number.isInteger(id) || !data) return NextResponse.json({ error: 'Invalid product details.' }, { status: 400 });
  const product = await db.product.update({ where: { id }, data });
  return NextResponse.json({ product });
}

export async function DELETE(request) {
  const denied = await adminResponse(); if (denied) return denied;
  let body; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: 'Choose a valid product.' }, { status: 400 });
  const existing = await db.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  const linkedItems = await db.orderItem.count({ where: { productId: id } });
  if (linkedItems > 0) {
    await db.product.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ ok: true, archived: true });
  }
  await db.product.delete({ where: { id } });
  return NextResponse.json({ ok: true, archived: false });
}
