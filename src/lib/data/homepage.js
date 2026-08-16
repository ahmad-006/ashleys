import { prisma } from '@/lib/db';
import { unstable_cache } from 'next/cache';

export const getHomepageData = unstable_cache(
  async () => {
    // 1. Fetch layout sections (only visible, ordered)
    const sectionsRaw = await prisma.homepageSection.findMany({
      where: { isVisible: true },
      orderBy: { order: 'asc' },
      include: {
        category: true
      }
    });

    // We still need all categories for the general "CategoryGrid" 
    const categories = await prisma.category.findMany({ 
      take: 8,
      orderBy: { name: 'asc' }
    });

    // Prepare data structures
    const sections = [];

    // Optimize DB calls by batching what we can, but since order matters and products overlap, 
    // we'll fetch exactly what the sections ask for.
    for (const sec of sectionsRaw) {
      if (sec.type === 'HERO') {
        const banners = await prisma.banner.findMany({
          where: { isActive: true },
          orderBy: { order: 'asc' }
        });
        sections.push({ ...sec, banners });
      } 
      else if (sec.type === 'FEATURED') {
        const products = await prisma.product.findMany({
          take: 8,
          where: { isFeatured: true },
          include: { variants: true, reviews: true }
        });
        sections.push({ ...sec, products });
      }
      else if (sec.type === 'TOP_SELLING') {
        const products = await prisma.product.findMany({
          take: 8,
          orderBy: { createdAt: 'asc' }, // Placeholder for top selling
          include: { variants: true, reviews: true }
        });
        sections.push({ ...sec, products });
      }
      else if (sec.type === 'NEW_ARRIVALS') {
        const products = await prisma.product.findMany({
          take: 8,
          orderBy: { createdAt: 'desc' },
          include: { variants: true, reviews: true }
        });
        sections.push({ ...sec, products });
      }
      else if (sec.type === 'CATEGORY_ROW' && sec.categoryId) {
        const products = await prisma.product.findMany({
          take: 8,
          where: { categoryId: sec.categoryId },
          orderBy: { createdAt: 'desc' },
          include: { variants: true, reviews: true }
        });
        sections.push({ ...sec, products });
      }
    }

    // fallback in case there's no sections in db yet
    const hasSections = sections.length > 0;

    return { hasSections, sections, categories };
  },
  ['homepage-data'],
  { revalidate: 3600, tags: ['homepage', 'products', 'categories', 'banners'] }
);
