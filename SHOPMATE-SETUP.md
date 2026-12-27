# ShopMate final — local setup and merge

The orange 3-tier app is now in this folder.

- Storefront: src/app and src/components
- API: src/app/api/products and src/app/api/orders
- Database: prisma/schema.prisma

Replaced files were copied to .shopmate-backup before overwrite.
Do not commit .env or .shopmate-backup.

## 1. Database

Copy .env.example to .env and paste a development PostgreSQL connection string.
Never commit .env. Use a disposable development database before applying schema changes.

To bootstrap the first administrator, set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD`
(at least 12 characters) in the local `.env` before seeding. `npm run db:seed`
bootstraps the first admin, creating the account or promoting the matching local
customer account. Public registration always creates a Customer. Do not put
production credentials in a local setup file.

## 2. Run locally

npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev

Open http://localhost:3000
Click the headphones. Every click changes the shell colour.
Place a demo order. Stock should drop. No card is charged.

The current schema adds users, sessions, customer-linked orders, returns and store
settings. `npx prisma db push` applies it to your configured development database.
Check `DATABASE_URL` first and do not use `db push` against production.

Visit `/login` to create a customer account or sign in, `/account` to view that
account's orders and request an eligible return, and `/studio` to open the protected
admin workspace. Returns can be approved or rejected; recording a refund restocks
the order once. ShopMate does not process card payments.

Only configure a public ChatterMate embed URL in Studio. The setting is visible to
store visitors so the widget can load; never put API credentials or secrets in it.

## 3. Merge into main

git checkout -b feat/orange-3tier
git add .
git status
git commit -m "Add orange 3-tier ShopMate storefront"
git push -u origin feat/orange-3tier

On GitHub, open a Pull Request from feat/orange-3tier into main and merge it.
Do not use git push --force.

Before the live site can save orders, add DATABASE_URL in Vercel:
Settings, Environment Variables, then redeploy.
