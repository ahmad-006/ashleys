const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const sections = await prisma.homepageSection.findMany();
  console.log(JSON.stringify(sections, null, 2));
}

check().catch(console.error).finally(() => prisma.$disconnect());
