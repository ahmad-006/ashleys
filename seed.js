import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding users and reviews...");

  // 1. Create Users
  const user1 = await prisma.user.upsert({
    where: { email: 'elena.r@example.com' },
    update: {},
    create: {
      email: 'elena.r@example.com',
      name: 'Elena R.',
      role: 'CUSTOMER',
    },
  });
  
  const user2 = await prisma.user.upsert({
    where: { email: 'michaels@example.com' },
    update: {},
    create: {
      email: 'michaels@example.com',
      name: 'Michael S.',
      role: 'CUSTOMER',
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'sarah.v@example.com' },
    update: {},
    create: {
      email: 'sarah.v@example.com',
      name: 'Sarah V.',
      role: 'CUSTOMER',
    },
  });

  const user4 = await prisma.user.upsert({
    where: { email: 'jessica.m@example.com' },
    update: {},
    create: {
      email: 'jessica.m@example.com',
      name: 'Jessica M.',
      role: 'CUSTOMER',
    },
  });

  console.log("Users created successfully.");

  // 2. Fetch the products
  const products = await prisma.product.findMany();
  
  if (products.length < 2) {
    console.error("Error: Products not found. Please ensure your products exist.");
    return;
  }

  const gown = products.find(p => p.slug === 'silk-gown') || products[0];
  const bag = products.find(p => p.slug === 'leather-bag') || products[1];

  // 3. Clear existing reviews to prevent duplicates if ran multiple times
  await prisma.review.deleteMany();

  // 4. Create Reviews
  const reviewsData = [
    // Reviews for Gown
    { rating: 5, title: 'Absolutely Stunning', comment: 'The quality of the silk is unmatched. It drapes beautifully and feels so luxurious against the skin. Wore it to a gala and got compliments all night.', userId: user1.id, productId: gown.id, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    { rating: 5, title: 'Perfect fit', comment: 'I was worried about buying a gown online but the fit is phenomenal. Truly true to size.', userId: user2.id, productId: gown.id, createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { rating: 4, title: 'Beautiful color', comment: 'The color is slightly richer in person than in the photos. The only reason for 4 stars is that it wrinkles a bit easily.', userId: user3.id, productId: gown.id, createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
    { rating: 5, title: 'Worth every penny', comment: 'This is an heirloom piece. The craftsmanship is pristine.', userId: user4.id, productId: gown.id, createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    { rating: 4, title: 'Very elegant', comment: 'Love the neckline and the way it falls. A bit long for me (I am 5\\'3) so I had to get it hemmed.', userId: user1.id, productId: gown.id, createdAt: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000) },
    
    // Reviews for Bag
    { rating: 5, title: 'My new everyday bag', comment: 'The leather is buttery soft and the gold hardware feels very substantial. Perfectly fits my phone, wallet, and keys.', userId: user3.id, productId: bag.id, createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    { rating: 4, title: 'Great quality', comment: 'Really beautiful bag, the stitching is perfect. Just wish the strap was a tiny bit longer.', userId: user1.id, productId: bag.id, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { rating: 5, title: 'Exceeded expectations', comment: 'I have bags from luxury houses that cost 5x this amount and this holds its own. Highly recommend.', userId: user4.id, productId: bag.id, createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { rating: 3, title: 'Nice but small', comment: 'The quality is undeniably good, but it is a bit smaller than I anticipated. Make sure to check the dimensions.', userId: user2.id, productId: bag.id, createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
    { rating: 5, title: 'A timeless classic', comment: 'I get compliments every time I wear it. It elevates even a simple jeans and t-shirt outfit.', userId: user3.id, productId: bag.id, createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000) },
  ];

  await prisma.review.createMany({
    data: reviewsData
  });

  console.log("10 Reviews created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
