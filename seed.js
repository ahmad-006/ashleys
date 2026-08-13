require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const categoriesData = [
  { name: "Women's Fashion", slug: "womens-fashion" },
  { name: "Men's Fashion", slug: "mens-fashion" },
  { name: "Home Elegance", slug: "home-elegance" },
  { name: "Jewelry & Watches", slug: "jewelry-watches" },
  { name: "Beauty & Fragrance", slug: "beauty-fragrance" },
  { name: "Leather Goods", slug: "leather-goods" },
  { name: "Accessories", slug: "accessories" },
  { name: "Exclusive Collectibles", slug: "exclusive-collectibles" }
];

const brands = ["Ashley's", "Gucci", "Chanel", "Tom Ford", "Hermes", "Cartier", "Armani Prive"];

async function main() {
  console.log('Truncating tables safely (cascades to delete all products and variants)...');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE categories, products CASCADE;');
  
  console.log('Creating categories...');
  const createdCats = [];
  for (const c of categoriesData) {
    const cat = await prisma.category.create({ data: c });
    createdCats.push(cat);
  }

  console.log('Generating 100 new products with dynamic variants...');
  
  const optionsTypes = [
    { name1: 'Size', name2: 'Color', values1: ['S', 'M', 'L'], values2: ['Black', 'White', 'Red'] },
    { name1: 'Capacity', name2: null, values1: ['50ml', '100ml', '200ml'], values2: [] },
    { name1: 'Material', name2: 'Style', values1: ['Leather', 'Suede'], values2: ['Classic', 'Modern'] },
    { name1: 'Bundle', name2: null, values1: ['Standard', 'With Case', 'Premium Kit'], values2: [] }
  ];

  for (let i = 1; i <= 100; i++) {
    const cat = createdCats[i % createdCats.length];
    const brand = brands[i % brands.length];
    const optType = optionsTypes[i % optionsTypes.length];
    
    const basePrice = Math.floor(Math.random() * 50000) + 10000;
    
    const product = await prisma.product.create({
      data: {
        name: `${brand} Signature Item ${i}`,
        slug: `${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-item-${i}`,
        description: `Experience the epitome of luxury with this handcrafted piece from ${brand}.`,
        price: basePrice,
        inventoryCount: Math.floor(Math.random() * 50) + 10,
        categoryId: cat.id,
        brand: brand,
        weight: parseFloat((Math.random() * 2 + 0.5).toFixed(2)),
        imageUrl: `https://picsum.photos/seed/productnew-${i}/800/1000`,
        option1Name: optType.name1,
        option2Name: optType.name2,
        option3Name: null,
      }
    });

    const variants = [];
    if (optType.name2) {
      for (const v1 of optType.values1) {
        for (const v2 of optType.values2) {
          variants.push({
            productId: product.id,
            sku: `SKU-${product.id.substring(0,6)}-${v1}-${v2}`.toUpperCase(),
            option1Value: v1,
            option2Value: v2,
            price: basePrice + Math.floor(Math.random() * 5000),
            inventoryCount: 15,
            weight: parseFloat((Math.random() * 0.5).toFixed(2)) // Sometimes variants have extra weight
          });
        }
      }
    } else {
      for (const v1 of optType.values1) {
        variants.push({
          productId: product.id,
          sku: `SKU-${product.id.substring(0,6)}-${v1}`.toUpperCase(),
          option1Value: v1,
          price: basePrice + Math.floor(Math.random() * 5000),
          inventoryCount: 15,
          weight: parseFloat((Math.random() * 0.5).toFixed(2))
        });
      }
    }
    
    await prisma.productVariant.createMany({ data: variants });
  }

  console.log('Seeded 100 products and their variants successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
