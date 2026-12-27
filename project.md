# ShopMate — প্রকল্পের requirements, বর্তমান অবস্থা ও agent handoff

## Implementation progress — 2026-12-08

এই রাউন্ডে ব্যবহারকারীর সরাসরি দেওয়া Shop/Account/Studio blueprint-কে বর্তমান scope ধরে source-এ প্রথম implementation যোগ হয়েছে। আগের handoff-এ উল্লেখ করা মূল PDF এই blueprint-এর অতিরিক্ত যাচাইয়ের জন্য এখনও উপকারী, কিন্তু এখানে সরাসরি দেওয়া requirements বাস্তবায়ন শুরু করার blocker নয়। এটি local code change; build, database setup, browser smoke test, push, merge বা deployment-এর প্রমাণ নয়।

- **Shop:** visible product list-এ active product filter, category/name/description search, product detail route এবং detail থেকে persisted cart-এ add করার flow যোগ হয়েছে। Guest checkout আগের মতো আছে; server DB থেকে price/stock নিয়ে checkout করে এবং signed-in order-কে account-এর সঙ্গে যুক্ত করে।
- **Account/auth:** customer registration/login/logout, scrypt password hash, hashed DB session token এবং HttpOnly/SameSite cookie; profile update; signed-in user-এর scoped order history; shipped/delivered own order-এর return request। Public registration সবসময় Customer role দেয়।
- **Studio:** admin-only dashboard API/UI; inventory add/edit/hide, order workflow, pending return approve/reject, approved return refund marker ও transaction-এ stock restock, customer roles, last-admin guard, status/sales report, low-stock summary, store name/ChatterMate HTTPS URL settings।
- **AI/payment:** ChatterMate-এর public embed URL configure করলে storefront/Account-এ iframe widget render হয়; URL না থাকলে widget বা placeholder AI answer দেখায় না। AI store-data থেকে উত্তর দিচ্ছে কি না, প্রকৃত ChatterMate setup ছাড়া নিশ্চিত নয়। Card/payment integration নেই; refund action শুধু refund record করে, card charge/refund করে না।
- **Schema/setup:** `User`, `Session`, `ReturnRequest`, `StoreSettings`, product visibility এবং optional order ownership যোগ হয়েছে। Local `.env`-এ development `DATABASE_URL` দরকার; প্রথম admin bootstrapping-এর জন্য `ADMIN_EMAIL` ও `ADMIN_PASSWORD` (কমপক্ষে ১২ অক্ষর) দিয়ে `npm run db:seed` চালাতে হবে। Schema-র জন্য development DB-তে `npx prisma db push` এবং `npx prisma generate` দরকার।
- **Next.js:** `orders` Route Handler থেকে Cache Components-এ বাদ দেওয়া `dynamic` export সরানো হয়েছে; `/api/products`-এ আগের known fix রাখা হয়েছে।
- **অযাচাইকৃত:** `npm run build`/lint/browser flow/DB concurrency/refund idempotency চালানো হয়নি। Schema এখনো কোনো database-এ প্রয়োগ করা হয়নি। কোনো commit/push/PR/merge/deployment করা হয়নি.

**পরের কাজ:** local `.env`-এ development PostgreSQL `DATABASE_URL` সেট করে Prisma client/schema apply ও প্রথম admin seed করো; তারপর build/lint ও Shop → Account → Studio end-to-end smoke test চালাও। AI integration সম্পূর্ণ যাচাই করতে প্রকৃত ChatterMate embed URL ও embed নির্দেশনা দরকার হতে পারে—API secret URL-এ বা browser-এ দিও না; server-side secret chat বা GitHub-এও দিও না।

> **বর্তমান অবস্থা:** কমলা থিমের ৩-টায়ার স্টোরফ্রন্টের বেসলাইন আছে। ব্যবহারকারীর টার্মিনাল আউটপুটে `feat/orange-3tier` ব্রাঞ্চে পুশ সফল হয়েছে। PDF-এর সব পেজ, রোল ও ফ্লো বাস্তবায়িত হয়েছে—এমন প্রমাণ নেই। `main`-এ মার্জ বা Vercel production deployment সফল হয়েছে কি না, সেটাও যাচাই করা বাকি।

## ১. প্রজেক্ট পরিচিতি

| বিষয় | তথ্য |
|---|---|
| প্রজেক্ট | ShopMate Commerce — single-retailer e-commerce application |
| GitHub | [shariful-ire/shopmate](https://github.com/shariful-ire/shopmate) |
| কাজের নিশ্চিত বেসলাইন | [`feat/orange-3tier`](https://github.com/shariful-ire/shopmate/tree/feat/orange-3tier) — ব্যবহারকারীর দেওয়া Git push output অনুযায়ী |
| চূড়ান্ত মার্জের লক্ষ্য | `main` — requirements, build ও পরীক্ষা পাস করার পর |
| পরিচিত লাইভ URL | [shopmate-khaki.vercel.app](https://shopmate-khaki.vercel.app) — কোন commit বর্তমানে live, Vercel dashboard-এ মিলিয়ে দেখতে হবে |
| ব্যবহারকারীর লোকাল ফোল্ডার | `D:\CleaverCreator.Ai\shopmate` |
| লোকাল টুলিং | Windows PowerShell, VS Code, Git, Node.js/npm এবং development PostgreSQL |
| চূড়ান্ত deliverable | VS Code-এ সম্পূর্ণ রানযোগ্য project folder, source ও setup instructions, যাচাই করা feature branch, `main`-এর জন্য review-ready PR |

### Requirements-এর উৎস ও অগ্রাধিকার

1. **মূল PDF:** *ShopMate Commerce — Single-Retailer E-commerce Platform with ChatterMate.ai*। এই handoff-এ পুরো PDF-এর পেজ, টেবিল ও exact acceptance criteria পাওয়া যায়নি। আলোচনায় উঠে আসা scope এখানে আছে। পরবর্তী agent মূল PDF সংগ্রহ করে requirement-by-requirement মিলাবে; এই ফাইলকে PDF-এর বিকল্প ধরবে না।
2. **ব্যবহারকারীর পরের স্পষ্ট নির্দেশনা:** React, component-based maintainable code, বাস্তব ৩-টায়ার, PostgreSQL, realistic কমলা ডিজাইন (নীল নয়), হালকা অ্যানিমেশন, হিরো প্রোডাক্টে প্রতি ক্লিকে রং বদল, এবং PDF-এর সব পেজ ও রোল কাজ করা।
3. **স্ট্যাকের পার্থক্য:** আলোচনায় মূল PDF-এর architecture হিসেবে Astro storefront ও FastAPI API উল্লেখ হয়েছিল। বর্তমান বেসলাইন Next.js (React) Route Handlers + Prisma + PostgreSQL। React requirement স্পষ্ট; তবে FastAPI বাদ দেওয়া, আলাদা backend deployment লাগবে কি না, এবং Astro সম্পর্কিত requirement বাতিল হয়েছে কি না—এর অনুমোদন ধরে নেওয়া যাবে না। PDF দেখে স্পষ্ট করো। বাধ্যতামূলক হলে backend/portal boundary অনুযায়ী migration পরিকল্পনা করো; অন্যথায় অকারণে চলতি Next.js বেসলাইন বদলাবে না।

### Status পড়ার নিয়ম

- **বেসলাইনে আছে:** ব্যবহারকারীর দেওয়া `git ls-tree`-তে ফাইল আছে অথবা চলমান বেসলাইন কোডে আচরণ দেখানো হয়েছে। এটি পূর্ণ feature test pass নয়।
- **লোকালে রিপোর্টেড:** ব্যবহারকারী বলেছেন সংশোধনের পর কোড চলছে। পূর্ণ checkout/database test record পাওয়া যায়নি।
- **বাকি / অযাচাইকৃত:** পুশ, implementation, test বা deployment-এর নির্ভরযোগ্য প্রমাণ নেই; পরের agent বর্তমান branch দেখে status বদলাবে।

## ২. Branch history ও সত্যিকার বেসলাইন

| ব্রাঞ্চ | এই আলোচনায় পাওয়া প্রমাণ | কী করা উচিত |
|---|---|---|
| `feat/orange-3tier` | পুশ সফল (`[new branch]`), upstream সেট হয়েছে; Prisma schema/seed, Products ও Orders API, modular UI ফাইল দেখা গেছে। | প্রথমে এখানকার এবং `main`-এর সর্বশেষ commit মিলিয়ে নাও। এটিই জানা implementation baseline। |
| `feat/orange-working-store` | ব্যবহারকারীর file tree-তে `src/app/api/store/route.js`, `HeroProduct.js`, `ShopPanels.js` আছে; Prisma directory নেই। | পুরো ৩-টায়ার সংস্করণ ধরে merge করবে না। দরকারি পরিবর্তন থাকলে আলাদাভাবে review করো। |
| `feat/orange-ui` | Remote branch list-এ দেখা গেছে; বিষয়বস্তু যাচাই করা হয়নি। | নাম দেখে complete ধরে merge করবে না। |
| `shopmateByChatterMate` | আগের কথোপকথনে পুরনো demo `index.html`-এর branch ও PR #1 হিসেবে উল্লেখ আছে। | পুরনো branch আবার merge করার আগে ancestry দেখো। রুটের `index.html` Next.js storefront-এর entry point নয়। |
| `feat/portals-roles`, `feat/shopmate-complete` | পূর্ণ পুশের সফল প্রমাণ নেই। ব্যবহারকারীর শেয়ার করা branch list-এ `feat/portals-roles` ছিল না; `feat/shopmate-complete`-ও প্রতিষ্ঠিত নয়। | এ নামগুলো checkout বা merge করতে বলার আগে remote ref নিশ্চিত করো। |
| `main` | আগের কথোপকথনে পুরনো storefront live ছিল বলা হয়েছে; ওই তথ্য বর্তমান অবস্থার প্রমাণ নয়। | নতুন করে fetch করে compare করো এবং Vercel production commit যাচাই করো। |

## ৩. বর্তমান ৩-টায়ার architecture

```text
Presentation   Next.js App Router + React components
               Browser → catalog, hero, cart, checkout
Application    Next.js Route Handlers → product read, order validation ও creation
Data           Prisma Client + PostgreSQL → products, orders, line items, stock
```

ব্রাউজার সরাসরি PostgreSQL-এ সংযোগ করে না; সার্ভার API Prisma দিয়ে DB ব্যবহার করে। এটি তিনটি **logical tier**। UI আর API এক Next.js deployment-এ চলতে পারে; **তিনটি পৃথক deployment** বর্তমান বেসলাইনে প্রতিষ্ঠিত নয়। PDF যদি পৃথক service চায়, সেটিকে আলাদা acceptance criterion বানাও।

### পরিচিত ফাইল ম্যাপ

| Path | বর্তমান কাজ / পরের agent-এর নজর |
|---|---|
| `src/app/page.js` | Storefront compose করে, products fetch, cart state এবং order submission। নতুন portal ঢোকাতে এটাকে এক বিশাল client component বানাবে না। |
| `src/app/layout.js` · `src/app/globals.css` | Root layout, global style, responsive কমলা storefront। বর্তমান UI অক্ষত রেখে portal যোগ করা ভালো। |
| `src/components/Header.js` · `HeroProduct.js` | Navigation/cart trigger; clickable headphone hero ও colour swatches। |
| `src/components/ProductCatalog.js` · `CartDrawer.js` | Category/search, stock UI, cart/checkout। প্রকৃত validation সার্ভারেই থাকবে। |
| `src/app/api/products/route.js` | PostgreSQL থেকে product list। Known Next.js compile fix নিচে আছে। |
| `src/app/api/orders/route.js` | বেসলাইন checkout `POST`; সার্ভারের product price দিয়ে total ও DB transaction-এ order/stock update করার কোড দেওয়া হয়েছিল। বর্তমান implementation ও concurrency test মিলিয়ে নাও। |
| `src/lib/db.js` · `src/lib/format.js` | Prisma client ও টাকায় price formatting। |
| `prisma/schema.prisma` · `prisma/seed.cjs` | পরিচিত স্কিমার মডেল `Product`, `Order`, `OrderItem`; demo catalog seed। Auth, returns বা stock audit schema আছে ধরে নিও না। |
| `.env.example` · `SHOPMATE-SETUP.md` | Environment template ও setup notes। নতুন agent-এর পরিবর্তনের পর দুটোই আপডেট করো। |
| `next.config.mjs` · `package.json` · `package-lock.json` | Next config, dependencies/scripts ও lockfile। প্যাকেজের exact version/scripts চালানোর আগে চেক করো। |
| `apply-shopmate-final.cjs` · `index.html` | পুরনো generator ও demo। Generator আবার চালিয়ে নতুন কোড overwrite কোরো না। ব্যবহার নেই প্রমাণ হলে আলাদা cleanup commit-এ সরাও। |

### Known local fix: Next.js Cache Components

`cacheComponents` চালু থাকা অবস্থায় `src/app/api/products/route.js`-এর `export const dynamic = 'force-dynamic';` থেকে compile error হয়েছিল। ওই export সরানোর পর ব্যবহারকারী বলেছেন কোড চলছে। পরের agent যাচাই করবে সংশোধনটি GitHub branch-এ আছে কি না। থাকলে ফের যোগ করবে না; না থাকলে শুধু ওই incompatible export সরিয়ে route test করবে। শুধু এই error ঢাকতে পুরো `cacheComponents` বন্ধ করবে না। Checkout-এর পর stock সত্যিই refresh হয় কি না সেটাও test করো।

## ৪. Feature matrix — কী আছে, কী বাকি

| এলাকা | জানা বেসলাইন | যা শেষ করতে বা যাচাই করতে হবে |
|---|---|---|
| Storefront | কমলা UI, modular React, catalog, search/filter, cart; hero click-এ রং বদলানোর কোড। | PDF-এ থাকা অতিরিক্ত storefront পেজ, brand assets ও variant আচরণ মিলাও। Desktop/mobile, keyboard ও reduced-motion test করো। Hero swatch যেন বাস্তব purchasable variant মনে না হয়, যদি variant data না থাকে। |
| Checkout | Guest checkout থেকে order API ও PostgreSQL-এর code path আছে; আগে এটিকে payment ছাড়া order flow হিসেবে বর্ণনা করা হয়েছিল। | সত্যিকারের DB-তে order, line item ও stock verify করো। Validation, stock shortage, duplicate submission, network retry ও concurrency test করো। Delivery, guest checkout ও payment rules PDF থেকে নাও। |
| Login ও RBAC | বেসলাইন tree-তে dedicated auth route বা portal দেখা যায়নি। | PDF-এর role list ও permission matrix লিখে session/auth, logout, server-side deny-by-default authorization এবং resource ownership যোগ করো। |
| Customer portal | আলাদা portal ও verified order history বেসলাইনে প্রতিষ্ঠিত নয়। | অনুমোদিত customer pages, profile/addresses, নিজের orders/details, status ও returns—PDF অনুযায়ী। Guest order-কে শুধু ফোন/ইমেইল মিলে গেলেই কোনো অ্যাকাউন্টে জুড়বে না; ownership policy আগে ঠিক করো। |
| Admin/retailer portal | Dedicated admin routes ও protected admin API-এর প্রমাণ নেই। | PDF অনুযায়ী dashboard, products/catalog, inventory, orders, returns, users/roles ইত্যাদি যোগ করো। কোনো page/API কেবল UI লুকিয়ে সুরক্ষিত ভাববে না। |
| Inventory | `Product.stock` ও checkout-এ stock decrement-এর বেসলাইন আছে। | Protected stock adjustment, audit trail, cancellation/return restock rules এবং concurrent purchase test। Variant/SKU, reservation ও low-stock feature কেবল নিশ্চিত scope অনুযায়ী। |
| Order management | Order ও line-item model, checkout থেকে order create। | Customer order views, admin list/detail, অনুমোদিত status transitions, cancellation policy ও প্রয়োজনীয় audit history। |
| Returns | Schema, route বা পেজের প্রমাণ নেই। | Return request, ownership/eligibility, review/decision, status tracking, restock/refund rules—PDF অনুযায়ী end-to-end। |
| ChatterMate.ai | AI integration-এর উল্লেখ ছিল; implementation বা API contract যাচাই হয়নি। | PDF-এ তার উদ্দেশ্য, credential, কোন portal-এ থাকবে ও কোন data নিতে পারবে তা বের করো। Secret server-side থাকবে; customer PII অপ্রয়োজনে পাঠানো যাবে না। |
| Online payments | বাস্তব payment integration-এর প্রমাণ নেই। | Required কি না, provider ও payment lifecycle PDF থেকে যাচাই করো। Required হলে sandbox, verified webhook, replay-safe processing ও manual acceptance test যোগ করো। কাজ না করা button বা demo-কে live payment বলবে না। |
| Production deployment | বিদ্যমান live URL আছে; feature commit live হওয়ার প্রমাণ নেই। | Vercel project/repo/production branch, deployment commit, build logs, env scopes, schema setup এবং live smoke test যাচাই করো। |

## ৫. Pages ও role contract

নিচের routes **প্রস্তাবিত**, implemented বা PDF-এ লেখা exact URL নয়। মূল PDF পাওয়ার পর প্রতিটি requirement link করো। `/#/login`-এর মতো আগের আলোচনার demo URL-কে বর্তমান Next.js route ধরে নিও না।

| Portal / actor | প্রস্তাবিত Next.js routes | Access / acceptance |
|---|---|---|
| Storefront / visitor | `/`, `/products/[id]`, `/cart` বা cart drawer, `/checkout` | Public browse; checkout guest/auth policy PDF অনুযায়ী। Product, price, stock ও variant data API/DB-backed হবে। |
| Authentication | `/login`, প্রয়োজন হলে `/register`, `/forgot-password`, `/reset-password` | Register/reset workflow শুধু confirmed scope অনুযায়ী। Logout-এ session invalidate হবে। Public sign-up থেকে admin হওয়া যাবে না। |
| Customer | `/account`, `/account/orders`, `/account/orders/[id]`, `/account/returns`, প্রয়োজন হলে `/account/addresses` | Signed-in customer শুধু নিজের তথ্য, orders ও returns দেখবে। ID জানা থাকলেও অন্য customer-এর data/API access হবে না। |
| Retailer/Admin | `/admin`, `/admin/products`, `/admin/inventory`, `/admin/orders`, `/admin/returns` | শুধু অনুমোদিত staff। Admin, inventory staff, support ইত্যাদি আলাদা role PDF-এ থাকলে তাদের permissions আলাদাভাবে implement ও test করো। |
| Users/roles, AI assistant ও সহায়ক pages | PDF অনুযায়ী route/placement নির্ধারণ | Named roles, per-action permission, data visibility ও integration scope নিশ্চিত না করে চালু করবে না। |

**Role matrix তৈরি করার সময়:** প্রতিটি resource-এর read/create/update/delete বা approve/cancel action-এর জন্য actor, ownership, UI route, server handler, allow/deny expectation এবং test রাখো। Session অনুপস্থিত হলে API-তে `401` এবং permission না থাকলে `403` বা নির্ধারিত anti-enumeration policy প্রয়োগ করো। Customer phone/address public route, client bundle বা অপ্রয়োজনীয় logs-এ রেখো না। পূর্বের আলোচনায় উল্লেখ করা demo credentials-কে কার্যকর বা production credentials ধরে নিও না।

## ৬. Implementation order — পরের agent-এর জন্য

1. **বেসলাইন যাচাই ও requirements traceability।** `git status -sb`, `git fetch origin --prune` এবং branch comparison চালাও। PDF থেকে প্রতিটি requirement-এর জন্য `ID | PDF পৃষ্ঠা | প্রয়োজন | role | route/API | schema | test | status` লিখে রাখো। আলাদা করে stack conflict ও payment/AI scope নিশ্চিত করো।
2. **চলন্ত storefront সংরক্ষণ।** কমলা hero, click-to-change-colour, catalog, cart এবং বর্তমান checkout-এর smoke test নাও। একই page overwrite করে পুরনো portal বা working flow হারিয়ে ফেলো না; প্রয়োজনমতো পৃথক components, layouts ও server modules বানাও।
3. **Database ও auth ভিত্তি।** Exact requirement অনুযায়ী user/role/session, order ownership, return ও inventory audit schema ডিজাইন করো। কমিট করা migrations, dev/test fixtures ও server-only secret handling রাখো। Shared/production DB-তে destructive reset বা অন্ধভাবে `db push` করবে না। আগের DB যদি migration history ছাড়া থাকে, আগে baseline ও backup plan তৈরি করো।
4. **Protected portals।** Login/logout, customer account এবং admin route/layout তৈরি করো। Shared server-side permission checks ব্যবহার করো এবং DB query-তেও ownership scope করো। এর পর catalog/inventory management ও order lifecycle যোগ করো।
5. **Returns ও integrations।** PDF-এর eligibility, approval, restock/refund ও audit rules বসাও। Payment/AI required হলে credentials ছাড়া graceful error এবং sandbox verification রাখো; credential-dependent test blocked হলে সেটা খোলাখুলি লিখো।
6. **QA ও release।** Acceptance checklist চালাও; setup notes ও `.env.example` আপডেট করো। Feature branch থেকে PR করো। PR-এ schema changes, test evidence, env/migration steps, unresolved gaps ও rollback plan উল্লেখ করো।

## ৭. বর্তমান বেসলাইন লোকালে পরীক্ষা — Windows PowerShell

### A. কোডের অবস্থান যাচাই

```powershell
Set-Location 'D:\CleaverCreator.Ai\shopmate'
git status -sb
git fetch origin --prune
git branch -r
git log -1 --oneline origin/main
git log -1 --oneline origin/feat/orange-3tier
git log --oneline origin/main..origin/feat/orange-3tier
git diff --stat origin/main...origin/feat/orange-3tier
```

Working tree clean হলে এবং feature branch কাজের জন্য দরকার হলে:

```powershell
git switch feat/orange-3tier
git pull --ff-only origin feat/orange-3tier
```

লোকাল branch নেই কিন্তু remote-এ আছে হলে: `git switch --track origin/feat/orange-3tier`। Uncommitted কাজ থাকলে আগে সংরক্ষণ করো। Branch diverge বা merge conflict হলে `--force` বা `reset --hard` দিয়ে মুছবে না।

### B. Install ও DB setup

```powershell
node --version
npm run
npm ci
npx prisma generate
```

- বর্তমান `package.json`-এর Node.js requirement ও lockfile মেনে চলো। `npm ci` lockfile-এর সঙ্গে মিল না পেলে কারণ বের করো; troubleshooting-এর জন্য Prisma/Next-এর নতুন major version ইনস্টল কোরো না।
- রুটে `.env` না থাকলে `Copy-Item .env.example .env` চালাও, তারপর **development/test PostgreSQL**-এর `DATABASE_URL` বসাও। বিদ্যমান `.env` overwrite কোরো না। 
- Secret GitHub বা chat-এ দিও না। `git ls-files -- .env .env.local`-এ কিছু এলে সেটা tracked; পুশের আগে ঠিক করো। আসল secret আগেই commit হয়ে থাকলে credential rotate করো।
- Repo-তে committed migrations থাকলে project-এর documented migration command ব্যবহার করো। পরিচিত বেসলাইনে migrations দেখা যায়নি; **শুধু খালি বা disposable development DB**-এর জন্য:

```powershell
npx prisma db push
node prisma/seed.cjs
npm run dev
```

আগের setup-এ এই seed script ব্যবহার করা হয়েছে; ভবিষ্যতে seed command বদলালে README/package scripts অনুসরণ করো। ডেটা মুছে ফেলার warning এলে সম্মতি দিও না; DB target আগে চেক করো।

### C. Smoke test, তারপর production build

1. `http://localhost:3000` খুলে hero product-এ কয়েকবার ক্লিক করো। প্রতিবার পরের রং আসবে এবং শেষ রঙের পর প্রথমটিতে ফিরবে।
2. `http://localhost:3000/api/products`-এ `200` ও product JSON দেখো। পেজে catalog load, search/filter, quantity control ও sold-out state পরীক্ষা করো।
3. Development DB-তে test order করো। Order ID, line items, DB-তে stored amount ও stock decrement মিলাও। প্রয়োজনে `npx prisma studio` **লোকালে** ব্যবহার করো। Browser total একাই প্রমাণ নয়।
4. Dev server বন্ধ করে `npm run build` চালাও। `npm run`-এ lint/test scripts থাকলে সেগুলোও চালাও। নতুন portal ও role tests যোগ হওয়া পর্যন্ত এই smoke test-কে পুরো প্রকল্পের acceptance test বলবে না।

## ৮. Release acceptance checklist

- [ ] মূল PDF-এর প্রতিটি requirement traceability table-এ mapped; mandatory rows pass, বাদ পড়া বা blocked items স্পষ্ট।
- [ ] নতুন clone থেকে documented commands দিয়ে install, schema setup, seed ও build চলে।
- [ ] কমলা UI, responsive layout, keyboard controls, reduced motion এবং hero colour cycle ঠিক আছে।
- [ ] DB-backed catalog/checkout কাজ করে; দাম ও stock সার্ভারে নির্ধারিত। শেষ ইউনিটের জন্য দুই concurrent order-এ দুটোই সফল হয় না। Retry/double-click duplicate order করে না।
- [ ] Login/logout এবং প্রতিটি PDF role-এর allow/deny test pass; সরাসরি URL/API access দিয়ে role bypass হয় না। এক customer অন্যের data পায় না।
- [ ] Order creation থেকে customer history, admin management, status changes এবং প্রযোজ্য return/restock পর্যন্ত end-to-end test pass।
- [ ] সব required payment/ChatterMate.ai flow যাচাই করা; credentials না থাকলে স্পষ্টভাবে blocked।
- [ ] `npm run build`, প্রযোজ্য lint ও automated tests pass; PR-এ ফল ও test instructions আছে।
- [ ] Git-এ secrets নেই; production ও preview env আলাদা; migration/rollback plan প্রস্তুত।
- [ ] Vercel-এর production deployment থেকে সঠিক commit ও live test ফল নিশ্চিত।

## ৯. GitHub → Vercel release sequence

1. `feat/orange-3tier` যাচাই করে তার ওপর নতুন feature branch নাও, অথবা মালিকের সিদ্ধান্ত অনুযায়ী একই working branch এগিয়ে নাও। Relevant files review করে commit/push করো; secret বা generated artifact stage কোরো না।
2. GitHub-এ **base `main` / compare verified feature branch** দিয়ে PR করো। অসম্পূর্ণ orange storefront শুধু live বদলানোর জন্য merge করলে আগের account/admin demo UI-ও বদলে যেতে পারে; তাই test ও PDF gap review আগে।
3. Vercel dashboard-এ `shariful-ire/shopmate` সঠিক connected repo কি না, production কোন branch দেখে, এবং Preview/Production environment-এ কোন DB যুক্ত তা নিশ্চিত করো। আগে preview test করো।
4. Production schema-এর জন্য reviewed migration চালানোর সময় ও দায়িত্ব নির্ধারণ করো। Existing DB-এর baseline/backup দরকার হলে আগে করো। Committed migrations প্রস্তুত থাকার পরই release procedure-এ production migration command নির্ধারণ করো; demo seed কখনো live DB-তে স্বয়ংক্রিয়ভাবে চালাবে না।
5. PR merge-এর পর Vercel deployment-এর **source commit SHA** `origin/main`-এর target commit-এর সঙ্গে মিলাও। Live URL ও production `/api/products` smoke test করো। Dashboard-এ নতুন deployment না এলে repo/branch integration দেখো; deployment থাকলেও live পুরনো দেখালে status, assigned domain ও build logs দেখো। Env বদলালে নতুন deployment প্রয়োজন হতে পারে।
6. Production smoke test fail হলে আগের healthy deployment-এ ফেরার পরিকল্পনা রাখো। DB migration হয়ে গেলে app rollback করা আর schema rollback করা এক নয়—compatibility আগে দেখো।

## ১০. পরবর্তী agent-এর শুরু এখান থেকে

প্রথমে **মূল PDF সংগ্রহ**, **`main` বনাম `feat/orange-3tier` তুলনা**, এবং **known compile fix-এর commit যাচাই**। তারপর current storefront ভাঙা ছাড়াই **auth + RBAC → customer/admin portals → order/inventory/returns → required integrations** ক্রমে এগোও। প্রতিটি ধাপে এই ফাইলে checklist, commit SHA, test results এবং সত্যিকারের blockers আপডেট করো। কোনো কাজকে *implemented*, *pushed*, *merged* বা *live* বলার আগে যথাক্রমে code/test, remote commit, PR merge এবং production deployment-এর প্রমাণ রাখো।
