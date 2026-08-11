const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config({ path: '.env.local' });

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Wiping existing database...');
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.wishlist.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  console.log('Seeding MVP database (2 Products, 2 Categories)...');

  // Create 2 Categories
  const cat1 = await prisma.category.create({
    data: { name: "Women's Fashion", slug: "womens-fashion" }
  });
  const cat2 = await prisma.category.create({
    data: { name: "Home Elegance", slug: "home-elegance" }
  });

  // Create 2 Products with Variants
  const gown = await prisma.product.create({
    data: {
      name: "Silk Evening Gown",
      slug: "silk-evening-gown",
      description: "A minimalist, elegant silk evening gown designed for sophisticated events.",
      price: 15000,
      categoryId: cat1.id,
      imageUrl: "https://picsum.photos/seed/silk-evening-gown/400/500",
      inventoryCount: 0, // Base inventory 0, relies on variants
      isFeatured: true
    }
  });

  // Create Variants for the Gown
  await prisma.productVariant.create({
    data: {
      sku: "GOWN-BLK-S",
      productId: gown.id,
      color: "Black",
      size: "Small",
      inventoryCount: 5,
    }
  });

  await prisma.productVariant.create({
    data: {
      sku: "GOWN-RED-M",
      productId: gown.id,
      color: "Ruby Red",
      size: "Medium",
      price: 16000, // Slightly more expensive
      inventoryCount: 3,
    }
  });

  await prisma.product.create({
    data: {
      name: "Ceramic Minimalist Vase",
      slug: "ceramic-minimalist-vase",
      description: "Handcrafted matte ceramic vase for modern home aesthetics.",
      price: 3500,
      categoryId: cat2.id,
      imageUrl: "https://picsum.photos/seed/ceramic-minimalist-vase/400/500",
      inventoryCount: 25,
      isFeatured: false
    }
  });

  console.log('Success: Database reset and seeded with exactly 2 products and 2 categories!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
