const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Fetching products to attach reviews to...");
  
  // Dynamically get the ACTUAL product IDs from the database
  const products = await prisma.product.findMany();
  
  if (products.length === 0) {
    console.log("❌ No products found in the database. Please add products first.");
    return;
  }

  console.log(`Found ${products.length} products. Grabbing the first two...`);
  const product1 = products[0];
  const product2 = products.length > 1 ? products[1] : products[0];

  console.log("Creating dummy users...");
  const user1 = await prisma.user.upsert({
    where: { email: 'elena.r@example.com' },
    update: {},
    create: { email: 'elena.r@example.com', name: 'Elena R.', role: 'CUSTOMER' },
  });
  const user2 = await prisma.user.upsert({
    where: { email: 'michaels@example.com' },
    update: {},
    create: { email: 'michaels@example.com', name: 'Michael S.', role: 'CUSTOMER' },
  });

  console.log("Clearing old reviews to prevent duplicates...");
  await prisma.review.deleteMany();

  console.log(`Inserting 10 reviews for ${product1.name} and ${product2.name}...`);
  await prisma.review.createMany({
    data: [
      // Product 1 Reviews
      { rating: 5, title: 'Absolutely Stunning', comment: 'The quality of the silk is unmatched.', userId: user1.id, productId: product1.id },
      { rating: 5, title: 'Perfect fit', comment: 'I was worried about buying a gown online but the fit is phenomenal.', userId: user2.id, productId: product1.id },
      { rating: 4, title: 'Beautiful color', comment: 'The color is slightly richer in person.', userId: user1.id, productId: product1.id },
      { rating: 5, title: 'Worth every penny', comment: 'This is an heirloom piece.', userId: user2.id, productId: product1.id },
      { rating: 4, title: 'Very elegant', comment: 'Love the neckline and the way it falls.', userId: user1.id, productId: product1.id },
      
      // Product 2 Reviews
      { rating: 5, title: 'My new everyday bag', comment: 'The leather is buttery soft and the gold hardware feels very substantial.', userId: user2.id, productId: product2.id },
      { rating: 4, title: 'Great quality', comment: 'Really beautiful bag, the stitching is perfect.', userId: user1.id, productId: product2.id },
      { rating: 5, title: 'Exceeded expectations', comment: 'Highly recommend.', userId: user2.id, productId: product2.id },
      { rating: 3, title: 'Nice but small', comment: 'Make sure to check the dimensions.', userId: user1.id, productId: product2.id },
      { rating: 5, title: 'A timeless classic', comment: 'I get compliments every time I wear it.', userId: user2.id, productId: product2.id },
    ]
  });

  console.log("✅ Success! 10 Reviews and Users have been added to the database.");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
