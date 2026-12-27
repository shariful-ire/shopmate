# Assumptions and verification notes

- The supplied ChatterMate script is the authoritative storefront integration and may be loaded publicly in the root layout. Its `data-agent` identifier is intended for browser use; no ChatterMate secret is embedded in the page.
- The existing application is retained as the working baseline. It uses Next.js 16.5.0, JavaScript, Prisma, and an existing product/order/user schema, despite the brief specifying a Next.js 15 TypeScript/Drizzle rebuild.
- ChatterMate's server API endpoint, authentication header, and payload could not be verified from the supplied information. No server API call has been guessed or implemented.
- `/api/healthz` checks that the Next.js handler can respond. It does not establish PostgreSQL readiness.
- Existing checkout is a demo flow with no card processing. Its stock update and order creation are transactional in the current Prisma code, but it does not implement the brief's full reservation lifecycle or idempotency contract.
- Email/password account login is the supported sign-in flow. Registration additionally collects a display name because it is required by the current user schema.
- Product removal preserves order history: products referenced by order items are hidden from the storefront; unreferenced products can be deleted.
- This workspace has no `.env` file or configured database credentials, so database-backed flows and the seed process could not be run here.
- Local Next.js development and production commands compile code but cannot spawn their worker processes in this managed execution environment (`spawn EPERM`).
