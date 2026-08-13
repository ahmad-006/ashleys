const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  console.log('Creating 8 Categories...');
  const categoryNames = [
    'Women\'s Fashion', 'Men\'s Fashion', 'Home Elegance', 'Jewelry & Watches',
    'Beauty & Fragrance', 'Leather Goods', 'Accessories', 'Exclusive Collectibles'
  ];

  const categories = await Promise.all(
    categoryNames.map(name => prisma.category.create({
      data: {
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      }
    }))
  );

  console.log('Generating 100 Products with Variants and Random Images...');
  const brands = ["Armani Prive", "Chanel", "Gucci", "Ashley's", "Tom Ford", "Cartier", "Hermes"];
  const products = [];

  for (let i = 1; i <= 100; i++) {
    const category = categories[i % 8];
    const brand = brands[i % brands.length];
    
    // Create Product
    const product = await prisma.product.create({
      data: {
        name: `${brand} Signature Item ${i}`,
        slug: `${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-item-${i}`,
        description: `Experience the epitome of luxury with this handcrafted piece from ${brand}. Perfect for the modern aficionado.`,
        price: Math.floor(Math.random() * 50000) + 5000,
        compareAtPrice: Math.random() > 0.5 ? Math.floor(Math.random() * 70000) + 60000 : null,
        inventoryCount: Math.floor(Math.random() * 50) + 5,
        isFeatured: i % 10 === 0,
        imageUrl: `https://picsum.photos/seed/product-${i}/800/1000`,
        brand,
        categoryId: category.id,
      }
    });
    products.push(product);

    // Variants for most products (80%)
    if (i % 5 !== 0) {
      await prisma.productVariant.createMany({
        data: [
          { sku: `SKU-${product.id}-SM`, productId: product.id, size: 'Small', color: 'Black', inventoryCount: 10, imageUrl: `https://picsum.photos/seed/variant-${i}-1/800/1000` },
          { sku: `SKU-${product.id}-MD`, productId: product.id, size: 'Medium', color: 'Black', inventoryCount: 5, imageUrl: `https://picsum.photos/seed/variant-${i}-2/800/1000` },
          { sku: `SKU-${product.id}-LG`, productId: product.id, size: 'Large', color: 'White', inventoryCount: 15, imageUrl: `https://picsum.photos/seed/variant-${i}-3/800/1000` }
        ]
      });
    }
  }

  console.log('Creating Orders for user cmsq7l0nq000024echkz6ja5b...');
  const userId = "cmsq7l0nq000024echkz6ja5b";
  
  // Check if user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) {
    // Fulfilled Order (DELIVERED)
    await prisma.order.create({
      data: {
        userId,
        status: 'DELIVERED',
        totalAmount: products[0].price + products[1].price,
        orderItems: {
          create: [
            { productId: products[0].id, quantity: 1, priceAtPurchase: products[0].price },
            { productId: products[1].id, quantity: 1, priceAtPurchase: products[1].price }
          ]
        }
      }
    });

    // In Progress Order (PROCESSING)
    await prisma.order.create({
      data: {
        userId,
        status: 'PROCESSING',
        totalAmount: products[2].price * 2,
        orderItems: {
          create: [
            { productId: products[2].id, quantity: 2, priceAtPurchase: products[2].price }
          ]
        }
      }
    });
    console.log('Orders created successfully.');
  } else {
    console.log(`User ${userId} not found in DB. Skipping orders.`);
  }

  console.log('Database successfully seeded!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
