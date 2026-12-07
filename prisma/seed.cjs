const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const filePath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, 'utf8');
  text.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.charAt(0) === '#') return;
    const eq = trimmed.indexOf('=');
    if (eq === -1) return;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    const quoted = (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"')
      || (value.charAt(0) === "'" && value.charAt(value.length - 1) === "'");
    if (quoted) value = value.slice(1, -1);
    if (!process.env[key]) process.env[key] = value;
  });
}

loadEnv();

const prisma = new PrismaClient();

const products = [
  { name: 'AuraBeat Pro Headphones', category: 'Audio', description: 'Wireless over-ear headphones with a warm komola shell.', price: 12800, stock: 14, emoji: '🎧', color: '#f97316' },
  { name: 'PulseBuds', category: 'Audio', description: 'Compact earbuds with a charging case.', price: 4200, stock: 20, emoji: '🎵', color: '#ea580c' },
  { name: 'BoomGo Speaker', category: 'Audio', description: 'A portable speaker for a small room.', price: 7600, stock: 8, emoji: '🔊', color: '#c2410c' },
  { name: 'Komola Linen Shirt', category: 'Apparel', description: 'Breathable linen in a late-afternoon orange.', price: 3200, stock: 22, emoji: '👕', color: '#fb923c' },
  { name: 'Copper Desk Lamp', category: 'Home', description: 'A low, warm light for evening work.', price: 5400, stock: 9, emoji: '💡', color: '#d97706' },
  { name: 'Saffron Pour-Over Set', category: 'Home', description: 'Speckled clay, sized for one slow cup.', price: 2800, stock: 18, emoji: '☕', color: '#b45309' },
  { name: 'Atelier Tote', category: 'Carry', description: 'A structured tote for a laptop and market runs.', price: 4100, stock: 11, emoji: '👜', color: '#9a3412' },
  { name: 'Terrace Runners', category: 'Apparel', description: 'Cushioned daily trainers with a rust outsole.', price: 6900, stock: 12, emoji: '👟', color: '#ea580c' },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing. Copy .env.example to .env and paste your Postgres URL.');
  }
  const count = await prisma.product.count();
  if (count > 0) {
    console.log('Database already has ' + count + ' products. Skipping seed.');
    return;
  }
  await prisma.product.createMany({ data: products });
  console.log('Seeded ' + products.length + ' products.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
