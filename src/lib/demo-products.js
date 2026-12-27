const featuredProducts = [
  { id: 9001, name: 'AuraBeat Pro Headphones', category: 'Audio', description: 'Wireless over-ear headphones with rich sound and a comfortable everyday fit.', price: 12800, stock: 14, emoji: '🎧', color: '#f97316', isActive: true },
  { id: 9002, name: 'PulseBuds', category: 'Audio', description: 'Compact wireless earbuds with a pocket-sized charging case.', price: 4200, stock: 20, emoji: '🎵', color: '#ea580c', isActive: true },
  { id: 9003, name: 'BoomGo Speaker', category: 'Audio', description: 'A portable Bluetooth speaker made for a desk, a room, or a day out.', price: 7600, stock: 8, emoji: '🔊', color: '#c2410c', isActive: true },
  { id: 9004, name: 'Komola Linen Shirt', category: 'Apparel', description: 'A breathable linen shirt in a warm late-afternoon orange.', price: 3200, stock: 22, emoji: '👕', color: '#fb923c', isActive: true },
  { id: 9005, name: 'Copper Desk Lamp', category: 'Home', description: 'A soft, warm desk light for reading and evening work.', price: 5400, stock: 9, emoji: '💡', color: '#d97706', isActive: true },
  { id: 9006, name: 'Saffron Pour-Over Set', category: 'Home', description: 'A speckled ceramic pour-over set, sized for one slow cup.', price: 2800, stock: 18, emoji: '☕', color: '#b45309', isActive: true },
  { id: 9007, name: 'Atelier Tote', category: 'Carry', description: 'A structured everyday tote for a laptop and market runs.', price: 4100, stock: 11, emoji: '👜', color: '#9a3412', isActive: true },
  { id: 9008, name: 'Terrace Runners', category: 'Apparel', description: 'Cushioned daily trainers with a durable rust-coloured outsole.', price: 6900, stock: 12, emoji: '👟', color: '#ea580c', isActive: true },
];

const catalogNames = ['Studio', 'Daily', 'Terra', 'Mono', 'Orbit', 'Cove', 'Ember', 'Field', 'Arc', 'Nook', 'Halo', 'Mellow'];
const catalogCategories = [
  ['Audio', '🎧'], ['Home', '💡'], ['Apparel', '👕'], ['Carry', '👜'],
  ['Office', '📓'], ['Wellness', '🌿'], ['Kitchen', '☕'], ['Outdoor', '⛺'],
];

const generatedProducts = Array.from({ length: 192 }, (_, index) => {
  const [category, emoji] = catalogCategories[index % catalogCategories.length];
  const name = `${catalogNames[index % catalogNames.length]} ${category} ${String(index + 1).padStart(3, '0')}`;
  return {
    id: 9100 + index,
    name,
    category,
    description: `A thoughtfully designed ${category.toLowerCase()} essential for everyday use, made for the Shopmate collection.`,
    price: 1400 + ((index * 613) % 16800),
    stock: index % 17 === 0 ? 0 : 4 + ((index * 7) % 29),
    emoji,
    color: ['#f97316', '#ea580c', '#d97706', '#c2410c', '#fb923c'][index % 5],
    isActive: true,
  };
});

export const demoProducts = [...featuredProducts, ...generatedProducts];
