import { formatPrice } from './format.js';

export const DEFAULT_CHATTERMATE_AGENT_ID = 'agt_3bd12c579b510c5debf0c9c9';
export const CHATTERMATE_WIDGET_SCRIPT_URL = 'https://chattermate.ai/widget/v1/loader.js';
export const DEFAULT_CHATTERMATE_BASE_URL = 'https://api.chattermate.ai';
export const DEFAULT_CHATTERMATE_CHAT_PATH = '/api/v1/chat/completions';
export const DEFAULT_CHATTERMATE_AUTH_HEADER = 'Authorization';
export const DEFAULT_CHATTERMATE_AUTH_PREFIX = 'Bearer';
export const DEFAULT_CHATTERMATE_MODEL = 'default';
export const DEFAULT_CHATTERMATE_TIMEOUT_S = 30;

export class ChatterMateError extends Error {
  constructor(message, code, status = 502) {
    super(message);
    this.name = 'ChatterMateError';
    this.code = code;
    this.status = status;
  }
}

export function getWidgetAgentId() {
  const value = String(process.env.NEXT_PUBLIC_CHATTERMATE_AGENT_ID || process.env.CHATTERMATE_AGENT_ID || '').trim();
  return /^agt_[a-zA-Z0-9_-]+$/.test(value) ? value : DEFAULT_CHATTERMATE_AGENT_ID;
}

function validateBaseUrl(raw) {
  const candidate = String(raw || '').trim() || DEFAULT_CHATTERMATE_BASE_URL;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new ChatterMateError('CHATTERMATE_BASE_URL must be a valid URL.', 'INVALID_CONFIG', 500);
  }
  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
  if ((parsed.protocol !== 'https:' && !isLocalHttp) || parsed.username || parsed.password) {
    throw new ChatterMateError(
      'CHATTERMATE_BASE_URL must use HTTPS (or http://localhost for local dev) without embedded credentials.',
      'INVALID_CONFIG',
      500
    );
  }
  return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}

function normalizePath(raw, fallback) {
  const value = String(raw || '').trim() || fallback;
  const withSlash = value.startsWith('/') ? value : `/${value}`;
  if (withSlash.includes('..') || withSlash.includes('://')) {
    throw new ChatterMateError('CHATTERMATE_CHAT_PATH must be a relative API path.', 'INVALID_CONFIG', 500);
  }
  return withSlash;
}

export function getChatterMateConfig() {
  const rawBaseUrl = String(process.env.CHATTERMATE_BASE_URL || '').trim();
  const baseUrl = validateBaseUrl(rawBaseUrl);
  const chatPath = normalizePath(process.env.CHATTERMATE_CHAT_PATH, DEFAULT_CHATTERMATE_CHAT_PATH);
  const authHeader = String(process.env.CHATTERMATE_AUTH_HEADER || '').trim() || DEFAULT_CHATTERMATE_AUTH_HEADER;
  const authPrefixEnv = process.env.CHATTERMATE_AUTH_PREFIX;
  const authPrefix =
    authPrefixEnv === undefined
      ? DEFAULT_CHATTERMATE_AUTH_PREFIX
      : String(authPrefixEnv).trim();
  const apiKey = String(process.env.CHATTERMATE_API_KEY || '').trim();
  const model = String(process.env.CHATTERMATE_MODEL || '').trim() || DEFAULT_CHATTERMATE_MODEL;
  const rawTimeout = Number(process.env.CHATTERMATE_TIMEOUT_S || DEFAULT_CHATTERMATE_TIMEOUT_S);
  const timeoutSeconds = Number.isFinite(rawTimeout)
    ? Math.min(120, Math.max(5, Math.round(rawTimeout)))
    : DEFAULT_CHATTERMATE_TIMEOUT_S;

  if (!/^[a-zA-Z0-9-]+$/.test(authHeader)) {
    throw new ChatterMateError('CHATTERMATE_AUTH_HEADER contains invalid characters.', 'INVALID_CONFIG', 500);
  }

  return {
    configured: Boolean(apiKey),
    baseUrl,
    chatPath,
    authHeader,
    authPrefix,
    apiKey,
    model,
    timeoutSeconds,
    agentId: getWidgetAgentId(),
  };
}

export function getPublicChatterMateStatus() {
  try {
    const config = getChatterMateConfig();
    return {
      widget: {
        enabled: true,
        scriptUrl: CHATTERMATE_WIDGET_SCRIPT_URL,
        agentId: config.agentId,
      },
      api: {
        configured: config.configured,
        baseUrl: config.baseUrl,
        chatPath: config.chatPath,
        model: config.model,
        timeoutSeconds: config.timeoutSeconds,
      },
    };
  } catch (error) {
    return {
      widget: {
        enabled: true,
        scriptUrl: CHATTERMATE_WIDGET_SCRIPT_URL,
        agentId: getWidgetAgentId(),
      },
      api: {
        configured: false,
        error: error.message || 'Invalid ChatterMate API configuration.',
      },
    };
  }
}

function buildAuthHeaders(config) {
  const tokenValue = config.authPrefix ? `${config.authPrefix} ${config.apiKey}` : config.apiKey;
  return {
    [config.authHeader]: tokenValue,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

export function selectRelevantProducts(products, query, limit = 16) {
  const active = Array.isArray(products)
    ? products.filter((product) => product && product.isActive !== false)
    : [];
  const text = String(query || '').toLowerCase();
  const terms = text
    .split(/[^a-z0-9\u0980-\u09ff]+/)
    .filter((word) => word.length >= 2);

  if (/\b(cheap|cheapest|lowest|budget|affordable)\b|কম\s*দাম/.test(text)) {
    return [...active].sort((a, b) => a.price - b.price).slice(0, Math.min(limit, 8));
  }
  if (/\b(expensive|highest|premium|luxury)\b/.test(text)) {
    return [...active].sort((a, b) => b.price - a.price).slice(0, Math.min(limit, 8));
  }

  const scored = active.map((product, index) => {
    const name = String(product.name || '').toLowerCase();
    const category = String(product.category || '').toLowerCase();
    const description = String(product.description || '').toLowerCase();
    let score = 0;

    if (name && text.includes(name)) score += 10;
    if (category && text.includes(category)) score += 5;

    for (const term of terms) {
      if (name.includes(term)) score += 4;
      if (category.includes(term)) score += 3;
      if (description.includes(term)) score += 1;
    }

    if (text.includes('stock') || text.includes('available')) {
      if (product.stock > 0) score += 1;
    }

    return { product, score, index };
  });

  const matched = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.product);

  if (matched.length > 0) return matched;
  return active.slice(0, Math.min(limit, 10));
}

export function buildStoreSystemPrompt({ storeName, products, latestQuery, returnWindowDays }) {
  const active = Array.isArray(products)
    ? products.filter((product) => product && product.isActive !== false)
    : [];
  const categories = new Map();
  let minPrice = Infinity;
  let maxPrice = -Infinity;

  for (const product of active) {
    categories.set(product.category, (categories.get(product.category) || 0) + 1);
    if (product.price < minPrice) minPrice = product.price;
    if (product.price > maxPrice) maxPrice = product.price;
  }

  const categorySummary = Array.from(categories.entries())
    .map(([name, count]) => `${name} (${count})`)
    .join(', ');

  const relevant = selectRelevantProducts(active, latestQuery, 16);
  const catalogLines = relevant.map((product) => {
    const stockLabel = product.stock > 0 ? `${product.stock} in stock` : 'out of stock';
    const desc = String(product.description || '').slice(0, 140);
    return `- [#${product.id}] ${product.name} | ${product.category} | ${formatPrice(product.price)} | ${stockLabel} | ${desc}`;
  });

  return [
    `You are the helpful shopping assistant for ${storeName}, a single-retailer online store.`,
    'Answer concisely, accurately, and politely using only the public store catalog details provided below.',
    'Do not invent prices, stock quantities, discounts, policies, or order statuses.',
    'If a customer asks about a private order, direct them to "Track Order" in the header or "My Account" (/account).',
    'Never ask for passwords, payment card details, or secret keys. Demo checkout does not charge cards.',
    '',
    `Store facts:`,
    `- Free delivery on orders over ${formatPrice(2500)}.`,
    `- Return window: ${returnWindowDays} days for eligible shipped/delivered orders via My Account.`,
    `- Active products: ${active.length}.`,
    categorySummary ? `- Categories: ${categorySummary}.` : '',
    active.length && Number.isFinite(minPrice) && Number.isFinite(maxPrice)
      ? `- Price range: ${formatPrice(minPrice)} to ${formatPrice(maxPrice)}.`
      : '',
    '',
    relevant.length ? 'Relevant catalog items:' : 'Catalog items: none available right now.',
    ...catalogLines,
  ]
    .filter(Boolean)
    .join('\n');
}

export function extractAssistantReply(payload) {
  if (!payload || typeof payload !== 'object') return '';

  // OpenAI Chat Completions format (/api/v1/chat/completions)
  const choiceContent = payload.choices?.[0]?.message?.content;
  if (typeof choiceContent === 'string' && choiceContent.trim()) {
    return choiceContent.trim();
  }
  if (Array.isArray(choiceContent)) {
    const text = choiceContent
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
      .trim();
    if (text) return text;
  }

  // Unified Responses format (/api/v1/responses)
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }
  if (Array.isArray(payload.output)) {
    const text = payload.output
      .flatMap((item) => (Array.isArray(item?.content) ? item.content : []))
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
      .trim();
    if (text) return text;
  }

  // Anthropic Messages format (/api/v1/messages)
  if (Array.isArray(payload.content)) {
    const text = payload.content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
      .trim();
    if (text) return text;
  }

  // Generic fallback fields
  for (const field of ['reply', 'message', 'text']) {
    if (typeof payload[field] === 'string' && payload[field].trim()) {
      return payload[field].trim();
    }
  }

  return '';
}

function buildRequestBody(config, systemPrompt, messages) {
  if (config.chatPath.endsWith('/responses')) {
    return {
      model: config.model,
      instructions: systemPrompt,
      input: messages,
    };
  }
  if (config.chatPath.endsWith('/messages')) {
    return {
      model: config.model,
      max_tokens: 700,
      system: systemPrompt,
      messages,
    };
  }
  return {
    model: config.model,
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: 0.4,
    max_tokens: 700,
  };
}

export async function sendChatterMateMessage({ messages, systemPrompt }) {
  const config = getChatterMateConfig();
  if (!config.configured) {
    throw new ChatterMateError(
      'ChatterMate server API is not configured yet. Add CHATTERMATE_API_KEY in .env to enable /api/chat.',
      'CHATTERMATE_NOT_CONFIGURED',
      503
    );
  }

  const endpoint = `${config.baseUrl}${config.chatPath}`;
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: buildAuthHeaders(config),
      body: JSON.stringify(buildRequestBody(config, systemPrompt, messages)),
      signal: AbortSignal.timeout(config.timeoutSeconds * 1000),
      cache: 'no-store',
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new ChatterMateError('ChatterMate API request timed out.', 'TIMEOUT', 504);
    }
    throw new ChatterMateError('Could not reach the ChatterMate API.', 'UPSTREAM_UNREACHABLE', 502);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new ChatterMateError('ChatterMate API authentication failed. Check CHATTERMATE_API_KEY.', 'AUTH_ERROR', 502);
    }
    if (response.status === 429) {
      throw new ChatterMateError('ChatterMate API rate limit reached. Please try again shortly.', 'RATE_LIMITED', 429);
    }
    const detail = data?.error?.message || data?.error || data?.message;
    const message =
      typeof detail === 'string' && detail.trim()
        ? detail.trim().slice(0, 200)
        : `ChatterMate API returned HTTP ${response.status}.`;
    throw new ChatterMateError(message, 'UPSTREAM_ERROR', 502);
  }

  const reply = extractAssistantReply(data);
  if (!reply) {
    throw new ChatterMateError('ChatterMate API returned an empty or unexpected response format.', 'INVALID_RESPONSE', 502);
  }

  return {
    reply,
    model: typeof data?.model === 'string' && data.model.trim() ? data.model.trim() : config.model,
    usage: data?.usage || null,
  };
}

export async function fetchChatterMateModels() {
  const config = getChatterMateConfig();
  if (!config.configured) {
    throw new ChatterMateError(
      'CHATTERMATE_API_KEY is not set in the server environment.',
      'CHATTERMATE_NOT_CONFIGURED',
      503
    );
  }

  let response;
  try {
    response = await fetch(`${config.baseUrl}/api/v1/models`, {
      method: 'GET',
      headers: buildAuthHeaders(config),
      signal: AbortSignal.timeout(config.timeoutSeconds * 1000),
      cache: 'no-store',
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new ChatterMateError('ChatterMate model lookup timed out.', 'TIMEOUT', 504);
    }
    throw new ChatterMateError('Could not reach the ChatterMate API.', 'UPSTREAM_UNREACHABLE', 502);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ChatterMateError(
      response.status === 401 || response.status === 403
        ? 'ChatterMate API key was rejected.'
        : `ChatterMate API returned HTTP ${response.status}.`,
      response.status === 401 || response.status === 403 ? 'AUTH_ERROR' : 'UPSTREAM_ERROR',
      502
    );
  }

  const list = Array.isArray(data?.data) ? data.data : Array.isArray(data?.models) ? data.models : [];
  return {
    ok: true,
    baseUrl: config.baseUrl,
    chatPath: config.chatPath,
    models: list
      .map((item) => (typeof item === 'string' ? item : item?.id || item?.name || ''))
      .filter(Boolean)
      .slice(0, 50),
  };
}
