# Assumptions and verification notes

- The supplied ChatterMate script (`https://chattermate.ai/widget/v1/loader.js`) is loaded globally in `src/app/layout.js` with `data-agent` (defaulting to `agt_3bd12c579b510c5debf0c9c9`, overridable via `NEXT_PUBLIC_CHATTERMATE_AGENT_ID`). No ChatterMate secret is embedded in the page.
- Content Security Policy is enforced via HTTP response headers in `next.config.mjs` (covering `script-src`, `frame-src`, `img-src`, `connect-src`, `style-src`, and `font-src` for `https://chattermate.ai`, plus `https://api.chattermate.ai` in `connect-src`) instead of a bare `<meta>` CSP tag, which would block Next.js inline hydration scripts without `'unsafe-inline'`.
- The existing application is retained as the working baseline. It uses Next.js 16.5.0, JavaScript, Prisma, and an existing product/order/user schema, despite the brief specifying a Next.js 15 TypeScript/Drizzle rebuild.
- Server-side ChatterMate Developer API support is implemented in `src/lib/chattermate.js` and `src/app/api/chat/route.js` using the documented `https://api.chattermate.ai` endpoints (`/api/v1/chat/completions`, `/api/v1/responses`, `/api/v1/messages`, and `/api/v1/models`) with `Authorization: Bearer <CHATTERMATE_API_KEY>` (or custom header/prefix). It stays inactive (`503 CHATTERMATE_NOT_CONFIGURED`) until `CHATTERMATE_API_KEY` is configured on the server; no fake answers are returned.
- `/api/healthz` checks that the Next.js handler can respond. It does not establish PostgreSQL readiness.
- Existing checkout is a demo flow with no card processing. Its stock update and order creation are transactional in the current Prisma code, but it does not implement the brief's full reservation lifecycle or idempotency contract.
- Email/password account login is the supported sign-in flow. Registration additionally collects a display name because it is required by the current user schema.
- Product removal preserves order history: products referenced by order items are hidden from the storefront; unreferenced products can be deleted.
- This workspace has no `.env` file or configured database credentials, so database-backed flows and the seed process could not be run here.
- Local Next.js development and production commands compile code but cannot spawn their worker processes in this managed execution environment (`spawn EPERM`).
