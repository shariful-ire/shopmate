import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { getCurrentUser } from '../../../lib/auth';

class OrderError extends Error {}

export async function POST(request) {
  const currentUser = await getCurrentUser();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const customer = String((body && body.customer) || '').trim();
  const phone = String((body && body.phone) || '').trim();
  const address = String((body && body.address) || '').trim();
  const items = Array.isArray(body && body.items) ? body.items : [];

  if (!customer || !phone || !address) {
    return NextResponse.json({ error: 'Name, phone and address are required.' }, { status: 400 });
  }
  if (items.length === 0) {
    return NextResponse.json({ error: 'Your bag is empty.' }, { status: 400 });
  }

  const quantities = new Map();
  for (const item of items) {
    const productId = Number(item && item.productId);
    const quantity = Number(item && item.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return NextResponse.json({ error: 'The bag has an invalid item.' }, { status: 400 });
    }
    const combined = (quantities.get(productId) || 0) + quantity;
    if (combined > 99) return NextResponse.json({ error: 'A product quantity cannot exceed 99.' }, { status: 400 });
    quantities.set(productId, combined);
  }

  try {
    const order = await db.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: Array.from(quantities.keys()) }, isActive: true },
      });
      if (products.length !== quantities.size) {
        throw new OrderError('A product in your bag is no longer available.');
      }

      let total = 0;
      const lines = [];
      for (const product of products) {
        const quantity = quantities.get(product.id);
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw new OrderError('Not enough stock for ' + product.name + '.');
        }
        total += product.price * quantity;
        if (!Number.isSafeInteger(total) || total > 2147483647) throw new OrderError('The order total is too large.');
        lines.push({ productId: product.id, quantity, price: product.price });
      }

      return tx.order.create({
        data: {
          customer: customer,
          phone: phone,
          address: address,
          total: total,
          userId: currentUser?.id,
          items: { create: lines },
        },
      });
    });

    return NextResponse.json({ order: order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error('POST /api/orders failed:', error);
    return NextResponse.json(
      { error: 'Could not place the order. Check DATABASE_URL and try again.' },
      { status: 500 }
    );
  }
}
