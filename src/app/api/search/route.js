import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { prisma } from '@/lib/db';
import { getTrendingSearches } from '@/lib/data/catalog';

export async function GET(req) {
  await connection();
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');

    // Return dynamic trending searches if no query
    if (!q || q.trim().length < 2) {
      const trending = await getTrendingSearches();
      return NextResponse.json({ 
        trending,
        products: [], 
        categories: [] 
      });
    }

    // Alternative A: Industrial-grade fuzzy search using pg_trgm
    const productsRaw = await prisma.$queryRaw`
      SELECT 
        p.id, 
        p.name, 
        p.slug, 
        p.image_url as "imageUrl", 
        p.price, 
        p.compare_at_price as "compareAtPrice",
        c.name as "categoryName",
        similarity(p.name::text, ${q}::text) as sml
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE similarity(p.name::text, ${q}::text) > 0.1 
         OR p.name ILIKE ${'%' + q + '%'}
         OR p.description ILIKE ${'%' + q + '%'}
      ORDER BY sml DESC, p.is_featured DESC
      LIMIT 6;
    `;
    
    // Map the raw SQL result back to the nested object format the frontend expects
    const formattedProducts = productsRaw.map(prod => ({
      id: prod.id,
      name: prod.name,
      slug: prod.slug,
      imageUrl: prod.imageUrl,
      price: prod.price,
      compareAtPrice: prod.compareAtPrice,
      category: { name: prod.categoryName }
    }));

    // Find up to 3 categories matching the query
    const categories = await prisma.category.findMany({
      where: {
        name: { contains: q, mode: 'insensitive' }
      },
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true
      },
      take: 3
    });

    return NextResponse.json({ products: formattedProducts, categories });
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
