import { prisma } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';

export async function getProductData(slug) {
  "use cache";
  cacheLife('hours');
  cacheTag(`product-${slug}`, 'products');
  
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      variants: true,
      reviews: {
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!product && slug === "royal-latha-giza-87-egyptian-cotton") {
    return {
      id: "spotlight-01",
      slug: "royal-latha-giza-87-egyptian-cotton",
      lotNumber: 42,
      name: "Royal Latha Giza 87 Egyptian Cotton",
      brand: "Bespoke Lahore Atelier",
      maker: "Bespoke Lahore Atelier",
      origin: "Alexandria, Egypt & Lahore, Pakistan",
      material: "100% Extra-Long Staple Giza 87 Cotton",
      finish: "Silken Liquid Luster Mercerization",
      price: 18500,
      compareAtPrice: 24000,
      inventoryCount: 6,
      totalPieces: 120,
      imageUrl: "/logo.png",
      description: "Spun from rare Giza 87 extra-long staple Egyptian cotton fibers along the Nile Delta, then cold-mercerized for an ethereal liquid handfeel. Each four-meter length is cut individually by senior master tailors.",
      specifications: [
        { key: "FIBER GRADE", value: "Giza 87 Extra-Long Staple (42mm)" },
        { key: "WEAVE ARCHITECTURE", value: "2-Ply High-Density Plain Weave" },
        { key: "CUT LENGTH", value: "4.5 Meters (Full Unstitched Suit)" },
        { key: "PROVENANCE", value: "Alexandria, Egypt / Woven Lahore Guild" }
      ],
      variants: [
        { id: "v-spotlight-1", option1Value: "Chalk White (Unbleached)", price: 18500, compareAtPrice: 24000, inventoryCount: 4 },
        { id: "v-spotlight-2", option1Value: "Raw Ivory (Natural Luster)", price: 18500, compareAtPrice: 24000, inventoryCount: 2 }
      ],
      reviews: []
    };
  }

  if (!product && slug === "cambodian-dehn-al-oudh-1998") {
    return {
      id: "vault-01",
      slug: "cambodian-dehn-al-oudh-1998",
      lotNumber: 88,
      name: "Vintage Cambodian Dehn Al Oudh (1998 Vintage)",
      brand: "Haute Parfumerie",
      price: 38000,
      inventoryCount: 2,
      imageUrl: "/logo.png",
      description: "Wild agarwood distilled in Kampong Speu, aged 28 years in dark crystal carboys.",
      specifications: [
        { key: "VINTAGE", value: "1998 Distillation" },
        { key: "ORIGIN", value: "Kampong Speu, Cambodia" },
        { key: "VOLUME", value: "12ml (1 Tola Crystal Flacon)" }
      ],
      variants: [],
      reviews: []
    };
  }

  if (!product && slug === "hand-spun-pashmina-sozni-doshalla") {
    return {
      id: "vault-02",
      slug: "hand-spun-pashmina-sozni-doshalla",
      lotNumber: 89,
      name: "Hand-Spun Pashmina Sozni Needlework Doshalla",
      brand: "Swat Master Weavers",
      price: 65000,
      inventoryCount: 1,
      imageUrl: "/logo.png",
      description: "Single artisan needlework completed over seven months using hand-spun Himalayan cashmere.",
      specifications: [
        { key: "FIBER", value: "100% Changthangi Pashmina Cashmere" },
        { key: "EMBROIDERY", value: "Single-Strand Sozni Needlework" },
        { key: "DIMENSIONS", value: "2.5m x 1.25m" }
      ],
      variants: [],
      reviews: []
    };
  }

  if (!product && slug === "royal-boski-silk-10-pound") {
    return {
      id: "vault-03",
      slug: "royal-boski-silk-10-pound",
      lotNumber: 90,
      name: "Royal Boski Silk 10-Pound Unstitched Suit",
      brand: "Imperial Silks",
      price: 32000,
      inventoryCount: 3,
      imageUrl: "/logo.png",
      description: "Traditional Chinese mulberry raw spun silk with hallmark guild selvage stamp.",
      specifications: [
        { key: "WEIGHT TIER", value: "Heavyweight 10-Pound Grade" },
        { key: "MATERIAL", value: "100% Mulberry Raw Spun Silk" },
        { key: "LENGTH", value: "7 Meters (Gentleman's Two-Piece Suit)" }
      ],
      variants: [],
      reviews: []
    };
  }

  return product;
}
