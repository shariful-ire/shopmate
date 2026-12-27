import { NextResponse, connection } from 'next/server';
import { getCurrentUser } from '../../../lib/auth';
import {
  ChatterMateError,
  buildStoreSystemPrompt,
  fetchChatterMateModels,
  getPublicChatterMateStatus,
  selectRelevantProducts,
  sendChatterMateMessage,
} from '../../../lib/chattermate';
import { db } from '../../../lib/db';
import { demoProducts } from '../../../lib/demo-products';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_TURNS = 20;
const MAX_MESSAGE_LENGTH = 2000;

const rateBuckets = globalThis.__shopmateChatRateBuckets ?? new Map();
if (!globalThis.__shopmateChatRateBuckets) {
  globalThis.__shopmateChatRateBuckets = rateBuckets;
}

function getClientKey(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0]?.trim();
  return ip || 'local';
}

function checkRateLimit(clientKey) {
  const now = Date.now();
  const entry = rateBuckets.get(clientKey);
  if (!entry || now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
    if (rateBuckets.size > 2000) {
      for (const [key, value] of rateBuckets.entries()) {
        if (now - value.windowStart >= RATE_LIMIT_WINDOW_MS) rateBuckets.delete(key);
      }
    }
    rateBuckets.set(clientKey, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  entry.count += 1;
  return true;
}

async function loadStoreContext() {
  let storeName = 'Shopmate';
  let chatterMateUrl = null;
  let products = demoProducts;
  let demoMode = true;

  try {
    const [settings, dbProducts] = await Promise.all([
      db.storeSettings?.findUnique
        ? db.storeSettings.findUnique({ where: { id: 1 }, select: { storeName: true, chatterMateUrl: true } })
        : Promise.resolve(null),
      db.product.findMany({
        where: { isActive: true },
        orderBy: { id: 'asc' },
        select: {
          id: true,
          name: true,
          category: true,
          description: true,
          price: true,
          stock: true,
          emoji: true,
          isActive: true,
        },
      }),
    ]);
    if (settings?.storeName) storeName = settings.storeName;
    if (settings?.chatterMateUrl) chatterMateUrl = settings.chatterMateUrl;
    if (Array.isArray(dbProducts) && dbProducts.length > 0) {
      products = dbProducts;
      demoMode = false;
    }
  } catch (error) {
    console.error('ChatterMate store context DB fallback:', error?.code || error?.name || 'unknown');
  }

  return { storeName, chatterMateUrl, products, demoMode };
}

function normalizeMessages(body) {
  const result = [];

  if (Array.isArray(body?.messages) && body.messages.length > 0) {
    for (const item of body.messages.slice(-MAX_TURNS)) {
      const role = item?.role === 'assistant' ? 'assistant' : item?.role === 'user' ? 'user' : null;
      const content = String(item?.content || '').trim();
      if (!role || !content) continue;
      if (content.length > MAX_MESSAGE_LENGTH) {
        return { error: `Each message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
      }
      result.push({ role, content });
    }
  } else {
    if (Array.isArray(body?.history)) {
      for (const item of body.history.slice(-(MAX_TURNS - 1))) {
        const role = item?.role === 'assistant' ? 'assistant' : item?.role === 'user' ? 'user' : null;
        const content = String(item?.content || '').trim();
        if (!role || !content || content.length > MAX_MESSAGE_LENGTH) continue;
        result.push({ role, content });
      }
    }
    const prompt = String(body?.message || '').trim();
    if (!prompt) return { error: 'Please enter a message.' };
    if (prompt.length > MAX_MESSAGE_LENGTH) {
      return { error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
    }
    result.push({ role: 'user', content: prompt });
  }

  if (result.length === 0 || result[result.length - 1].role !== 'user') {
    return { error: 'The latest message must come from the user.' };
  }

  return { messages: result };
}

export async function GET(request) {
  await connection();
  const status = getPublicChatterMateStatus();
  const url = new URL(request.url);

  let storeName = 'Shopmate';
  let chatterMateUrl = null;
  try {
    if (db.storeSettings?.findUnique) {
      const settings = await db.storeSettings.findUnique({
        where: { id: 1 },
        select: { storeName: true, chatterMateUrl: true },
      });
      if (settings?.storeName) storeName = settings.storeName;
      if (settings?.chatterMateUrl) chatterMateUrl = settings.chatterMateUrl;
    }
  } catch {
    // Store settings table may be unavailable in demo/fallback mode.
  }

  if (url.searchParams.get('check') === 'models') {
    const user = await getCurrentUser().catch(() => null);
    if (!user) {
      return NextResponse.json({ error: 'Please log in.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }
    if (user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
    }
    try {
      const probe = await fetchChatterMateModels();
      return NextResponse.json(
        { ...status, store: { name: storeName, chatterMateUrl }, probe },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    } catch (error) {
      const statusCode = error instanceof ChatterMateError ? error.status : 502;
      const code = error instanceof ChatterMateError ? error.code : 'UPSTREAM_ERROR';
      return NextResponse.json(
        { ...status, store: { name: storeName, chatterMateUrl }, error: error.message, code },
        { status: statusCode, headers: { 'Cache-Control': 'no-store' } }
      );
    }
  }

  return NextResponse.json(
    { ...status, store: { name: storeName, chatterMateUrl } },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request) {
  if (!checkRateLimit(getClientKey(request))) {
    return NextResponse.json(
      { error: 'Too many chat requests. Please wait a minute and try again.', code: 'RATE_LIMITED' },
      { status: 429, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const parsed = normalizeMessages(body);
  if (parsed.error) {
    return NextResponse.json(
      { error: parsed.error },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const latestQuery = parsed.messages[parsed.messages.length - 1].content;
  const { storeName, products, demoMode } = await loadStoreContext();
  const returnWindowDays = Math.max(1, Number(process.env.RETURN_WINDOW_DAYS) || 30);

  const systemPrompt = buildStoreSystemPrompt({
    storeName,
    products,
    latestQuery,
    returnWindowDays,
  });

  try {
    const result = await sendChatterMateMessage({
      messages: parsed.messages,
      systemPrompt,
    });
    const matchedProducts = selectRelevantProducts(products, latestQuery, 4).map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      emoji: product.emoji,
    }));

    return NextResponse.json(
      {
        reply: result.reply,
        model: result.model,
        source: 'chattermate-api',
        demoCatalog: demoMode,
        matchedProducts,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    if (error instanceof ChatterMateError) {
      return NextResponse.json(
        { error: error.message, code: error.code, widgetEnabled: true },
        { status: error.status, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('POST /api/chat failed:', error?.code || error?.name || 'unknown');
    return NextResponse.json(
      { error: 'Could not complete the ChatterMate chat request.', code: 'CHAT_FAILED', widgetEnabled: true },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
