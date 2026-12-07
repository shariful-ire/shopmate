# ShopMate final — local setup and merge

The orange 3-tier app is now in this folder.

- Storefront: src/app and src/components
- API: src/app/api/products and src/app/api/orders
- Database: prisma/schema.prisma

Replaced files were copied to .shopmate-backup before overwrite.
Do not commit .env or .shopmate-backup.

## 1. Database

Copy .env.example to .env and paste a Neon or Supabase connection string.

## 2. Run locally

npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev

Open http://localhost:3000
Click the headphones. Every click changes the shell colour.
Place a demo order. Stock should drop. No card is charged.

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
