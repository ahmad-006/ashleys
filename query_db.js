const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("--- USERS ---");
  const users = await prisma.user.findMany({ select: { email: true, name: true, role: true } });
  console.log(JSON.stringify(users, null, 2));

  console.log("\n--- CATEGORIES ---");
  const categories = await prisma.category.findMany({ select: { name: true, slug: true } });
  console.log(JSON.stringify(categories, null, 2));

  console.log("\n--- PRODUCTS & VARIANTS ---");
  const products = await prisma.product.findMany({
    select: {
      name: true,
      price: true,
      weight: true,
      option1Name: true,
      option2Name: true,
      option3Name: true,
      variants: {
        select: {
          sku: true,
          option1Value: true,
          option2Value: true,
          option3Value: true,
          weight: true,
          price: true,
          imageUrl: true
        }
      }
    }
  });
  console.log(JSON.stringify(products, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
