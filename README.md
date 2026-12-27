# ShopMate

ShopMate is a single-retailer e-commerce demo built with Next.js App Router, React, Prisma, and PostgreSQL. It supports a live product catalog, a local cart, simulated checkout, email/password accounts, customer order history, and an admin Studio for product and order management.

## Start locally

1. Install Node.js 20.9+ and PostgreSQL 16, then create a database and user named `shopmate` (or use your own credentials).
2. Copy `.env.example` to `.env`; set `DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters).
3. Run `npm install`.
4. Run `npm run db:setup`.
5. Run `npm run dev` and open `http://localhost:3000`.

`db:seed` is safe to rerun: it adds any missing demo products and creates the initial admin if no admin exists. Sign in with the configured admin email and password; customer accounts can be registered on the sign-in page.

## Working features

- Product catalog, category filter, search, detail pages, and stock-aware cart.
- Email/password customer registration and login with database-backed, HTTP-only sessions.
- Demo order placement with stock checks, customer order history, and return requests.
- Admin Studio: create products, edit prices and stock, hide or remove products, process order status, and review return requests.
- ChatterMate widget loader in the root layout.
- `/api/healthz` for app health and `/api/readyz` for database readiness.
- If PostgreSQL is unavailable, the storefront shows eight local sample products in browse-only demo mode.

## Before public production use

This codebase is an MVP, not a completed production commerce platform. It does not process payments, send transactional email, implement hardened refresh-token/CSRF/lockout flows, provide item-level inventory reservations or order idempotency, or include automated end-to-end and concurrency tests. Configure production PostgreSQL, TLS, backups, monitoring, and a real payment/email provider before accepting customers. The ChatterMate browser widget is installed, but its server-side gateway has not been built because its API protocol was not supplied for verification.
