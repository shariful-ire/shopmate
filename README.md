# ShopMate — Project Handoff & Fix Guide

ShopMate is a single-retailer e-commerce MVP built with Next.js App Router, React, Prisma, and PostgreSQL. The storefront includes a product catalog, search and filters, a local cart, demo checkout, email/password accounts, customer orders, an admin Studio, and a product question assistant.

This document records what is working, what caused the earlier errors, and what must still be configured before public production use.

## What is already implemented

- Storefront homepage with hero section, product cards, categories, search, price filter, stock filter, sorting, and “See more products”.
- 200 local demo products in `src/lib/demo-products.js` (8 featured products plus 192 generated products).
- Product detail pages at `/products/[id]`.
- Cart drawer with stock-aware quantity controls and demo order submission.
- Email/password login and customer registration at `/login`.
- Customer account page at `/account` with order history and return requests.
- Admin Studio at `/studio` with product create, edit, hide/delete, inventory updates, order status changes, returns, reports, customers, and store settings.
- ChatterMate loader in the root layout using the supplied agent ID.
- Product question assistant for product name, price, category, stock, and basic recommendations.
- `/api/healthz` application health endpoint and `/api/readyz` database readiness endpoint.
- Fallback catalog mode: if PostgreSQL is unavailable, the storefront shows local demo products so the UI can still be reviewed.

## Earlier mistakes and their fixes

### 1. Storefront data did not load

Cause: the app had no `.env` file or reachable PostgreSQL database. The seed script also stopped when any product existed, which made a partial database stay partial.

Fix: `.env.example` was expanded, `.env` was created locally, the seed is now safe to rerun and adds missing products, and the catalog falls back to local demo data when the database is unavailable.

For real data, set a valid `DATABASE_URL`, then run:

```powershell
npm install
npx prisma generate
npm run db:push
npm run db:seed
```

### 2. `db.storeSettings` was undefined

Cause: the installed/generated Prisma client was older than `prisma/schema.prisma`, so the `StoreSettings` delegate did not exist.

Fix: `/api/store-settings` now has a safe fallback. The correct long-term fix is to regenerate the Prisma client after the schema is current:

```powershell
npx prisma generate
```

### 3. Vercel build failed on `new Date()`

Cause: `new Date().getFullYear()` was used directly inside the Client Component homepage footer. Next.js 16 blocked it during prerendering.

Fix: the footer now uses a stable year value (`2026`). The error was in `src/app/page.js`.

### 4. GitHub was confused with deployment

GitHub stores the source code. It does not run the Next.js website by itself. The repository is synced when this succeeds:

```powershell
git push origin main
```

Vercel, Render, Railway, or another hosting service must be connected separately for a live website.

### 5. Text output was pasted into PowerShell as commands

Lines such as `origin: ...`, `branch: main`, and `working tree: clean` are command output, not commands. Only run actual commands beginning with `git`, `npm`, `npx`, or `cd`.

## Local setup

### 1. Requirements

- Node.js 20.9 or newer
- PostgreSQL 16 or a hosted PostgreSQL provider
- Git

### 2. Create the environment file

Copy `.env.example` to `.env` and replace the placeholders:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/shopmate?schema=public"
ADMIN_EMAIL="your-real-email@example.com"
ADMIN_PASSWORD="a-strong-password-at-least-12-characters"
```

Never commit `.env`. It is ignored by Git. Only `.env.example` belongs in the repository.

### 3. Prepare the database and run the app

```powershell
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

Admin login: open `/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then go to `/studio`.

## Vercel deployment

1. Push the latest code to GitHub:

```powershell
git add .
git commit -m "Prepare ShopMate deployment"
git push origin main
```

2. In Vercel, import `shariful-ire/shopmate`.

3. Add these Environment Variables in Vercel Project Settings → Environment Variables:

```text
DATABASE_URL=<hosted PostgreSQL connection string>
ADMIN_EMAIL=<admin email>
ADMIN_PASSWORD=<strong admin password>
SIMULATED_PAYMENT_MODE=auto_paid
RETURN_WINDOW_DAYS=30
```

4. Redeploy after saving the variables.

5. Check:

```text
/api/healthz
/api/readyz
```

`/api/readyz` must return database `connected` before real products, accounts, and orders can work.

Do not use a local `localhost` database URL in Vercel. Vercel cannot reach PostgreSQL running on your own computer. Use Neon, Supabase, Railway, Render, or another hosted PostgreSQL provider.

## ChatterMate setup

The browser widget loader is installed globally in `src/app/layout.js`:

```html
<script src="https://chattermate.ai/widget/v1/loader.js" data-agent="agt_3bd12c579b510c5debf0c9c9" async></script>
```

Override the agent ID with `NEXT_PUBLIC_CHATTERMATE_AGENT_ID` if needed. Do not put secret API keys in client code or the Studio public URL field.

### Content Security Policy (CSP)

CSP is applied as an HTTP response header in `next.config.mjs` (instead of a bare `<meta http-equiv="Content-Security-Policy">` tag) so `https://chattermate.ai` is allowed for `script-src`, `frame-src`, `img-src`, `connect-src`, `style-src`, and `font-src`, `https://api.chattermate.ai` is allowed for `connect-src`, and Next.js inline hydration scripts continue to work.

### Server-side ChatterMate API (`/api/chat`)

`src/app/api/chat/route.js` and `src/lib/chattermate.js` connect server-side chat requests to the ChatterMate.Ai Developer API with live Shopmate catalog context (public product data only — no customer PII). Set `CHATTERMATE_API_KEY` (`cm_test_...` or `cm_live_...`) in `.env` to enable it:

- `GET /api/chat` — returns public widget/API status (never exposes keys); admins can append `?check=models` to probe `GET /api/v1/models`.
- `POST /api/chat` — accepts `{ message, history }` or `{ messages }`, rate-limits per IP, supports `/api/v1/chat/completions`, `/api/v1/responses`, and `/api/v1/messages`, and returns `503 CHATTERMATE_NOT_CONFIGURED` cleanly if `CHATTERMATE_API_KEY` is not set.

## Current limitations before production

The app is a working MVP, but it is not a complete hardened commerce platform yet:

- Checkout is simulated and does not process real payments.
- No transactional email provider is connected.
- Auth uses the existing database session design; production hardening such as refresh-token rotation, CSRF protection, rate limiting, and lockout should be added.
- Product stock is decremented in the current demo order flow; the full reservation, idempotency, and outbox workflow is not implemented.
- Automated unit, integration, concurrency, and Playwright tests are not present.
- The current app uses JavaScript and Prisma. The original larger blueprint requested strict TypeScript and Drizzle, which have not been migrated.
- The local fallback catalog is browse-only. Checkout and account changes require a working database.
- Replace placeholder email addresses and social links before publishing.

## Useful commands

```powershell
npm run dev          # development server
npm run build        # production build
npm run start        # run production build
npm run lint         # lint the source
npm run db:push      # apply Prisma schema to the configured database
npm run db:seed      # add demo products and bootstrap the first admin
npm run db:setup     # db:push followed by db:seed
```

## Final verification checklist

- [ ] `.env` has a real, reachable PostgreSQL `DATABASE_URL`.
- [ ] `npx prisma generate` completes successfully.
- [ ] `npm run db:push` completes successfully.
- [ ] `npm run db:seed` reports the demo product count.
- [ ] `/api/readyz` reports `database: connected`.
- [ ] Customer registration and login work.
- [ ] Admin login opens `/studio`.
- [ ] Admin can create and edit a product.
- [ ] Product changes appear in the storefront.
- [ ] Demo checkout creates an order and reduces stock.
- [ ] Vercel Environment Variables are configured with hosted database credentials.
- [ ] `.env` is not committed or uploaded to GitHub.
