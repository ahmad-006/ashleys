const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const products = await prisma.product.findMany({
    where: {
      compareAtPrice: {
        not: null
      }
    },
    select: {
      id: true,
      name: true,
      price: true,
      compareAtPrice: true
    }
  });

  const variants = await prisma.productVariant.findMany({
    where: {
      compareAtPrice: {
        not: null
      }
    },
    select: {
      id: true,
      sku: true,
      price: true,
      compareAtPrice: true,
      product: {
        select: { name: true }
      }
    }
  });

  console.log('PRODUCTS with compareAtPrice:', products.length > 0 ? products : 'None');
  console.log('VARIANTS with compareAtPrice:', variants.length > 0 ? variants : 'None');
}

main().catch(console.error).finally(() => prisma.$disconnect());
