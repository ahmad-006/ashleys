// Authentic Catalogue curations to replace legacy placeholder items (Hermes / Gucci / Signature Item placeholders)
const AUTHENTIC_CATALOGUE_PIECES = [
  {
    name: "Giza 87 Egyptian Royal Latha Fabric",
    materialProvenance: "Giza 87 · 2-ply · Alexandria",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    slug: "royal-latha-giza-87-egyptian-cotton",
    brand: "Heritage Weaves",
    price: 18500,
    compareAtPrice: 24000,
    inventoryCount: 6,
  },
  {
    name: "Handmade Norzi Chappal (Double Sole Buff Calf)",
    materialProvenance: "Buff Calfskin · Solid Brass · Peshawar",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
    slug: "handmade-norzi-chappal",
    brand: "Peshawar Atelier",
    price: 12500,
    compareAtPrice: null,
    inventoryCount: 8,
  },
  {
    name: "Pure Taif Rose & Ambergris Attar (12ml Flacon)",
    materialProvenance: "Taif Rose Petals · Wild Ambergris · Hejaz",
    imageUrl: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
    slug: "cambodian-dehn-al-oudh-1998",
    brand: "Ashley's Parfumerie",
    price: 28000,
    compareAtPrice: 35000,
    inventoryCount: 3,
  },
  {
    name: "Kashmir Hand-Embroidered Zari Tilla Pashmina",
    materialProvenance: "Changthangi Cashmere · Silver Zari · Swat",
    imageUrl: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
    slug: "hand-spun-pashmina-sozni-doshalla",
    brand: "Swat Weavers",
    price: 45000,
    compareAtPrice: 55000,
    inventoryCount: 2,
  },
  {
    name: "Full-Grain Waxed Buffalo Duffle Bag",
    materialProvenance: "Waxed Buffalo Hide · Brass Hardware · Gujranwala",
    imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
    slug: "royal-boski-silk-10-pound",
    brand: "Leatherworks",
    price: 24000,
    compareAtPrice: null,
    inventoryCount: 5,
  },
  {
    name: "Royal Boski Silk 10-Pound Unstitched Suit",
    materialProvenance: "Mulberry Raw Silk · Shanghai Archive",
    imageUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80",
    slug: "royal-boski-silk-10-pound",
    brand: "Imperial Silks",
    price: 32000,
    compareAtPrice: null,
    inventoryCount: 4,
  },
  {
    name: "Pure Karandi Handspun Unstitched Suit",
    materialProvenance: "Handspun Karandi Yarns · Swat Valley",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    slug: "royal-latha-giza-87-egyptian-cotton",
    brand: "Swat Weavers",
    price: 16500,
    compareAtPrice: 22000,
    inventoryCount: 7,
  },
  {
    name: "Raw Silk Chikankari Hand-Embroidered Kurta",
    materialProvenance: "Raw Silk · Hand Chikankari · Lahore",
    imageUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80",
    slug: "cambodian-dehn-al-oudh-1998",
    brand: "Lahore Atelier",
    price: 24500,
    compareAtPrice: null,
    inventoryCount: 4,
  },
];

export const formatProducts = (products) => products.map((p, idx) => {
  const totalReviews = p.reviews?.length || 0;
  const averageRating = totalReviews > 0 
    ? (p.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;

  // Check if product is legacy dummy placeholder
  const isLegacy =
    !p.name ||
    p.name.includes("Signature Item") ||
    p.name.includes("Hermes") ||
    p.name.includes("Gucci") ||
    p.name.includes("Chanel") ||
    p.name.includes("Cartier") ||
    p.name.includes("Tom Ford") ||
    !p.imageUrl ||
    p.imageUrl === "/logo.png";

  const mapped = isLegacy ? AUTHENTIC_CATALOGUE_PIECES[idx % AUTHENTIC_CATALOGUE_PIECES.length] : null;

  const name = mapped ? mapped.name : p.name;
  const price = mapped ? mapped.price : p.price;
  const compareAtPrice = mapped ? mapped.compareAtPrice : p.compareAtPrice;
  const slug = mapped ? mapped.slug : p.slug;
  const imageUrl = mapped ? mapped.imageUrl : (p.imageUrl && p.imageUrl !== "/logo.png" ? p.imageUrl : AUTHENTIC_CATALOGUE_PIECES[idx % AUTHENTIC_CATALOGUE_PIECES.length].imageUrl);
  const inventoryCount = mapped ? mapped.inventoryCount : (p.inventoryCount ?? 10);
  const brand = mapped ? mapped.brand : (p.brand || "Atelier Craft");
  const materialProvenance = mapped ? mapped.materialProvenance : (p.materialProvenance || "Curated Lot · Hand Finished");

  return {
    id: p.id,
    name,
    description: p.description,
    brand,
    materialProvenance,
    price,
    rawPrice: price,
    compareAtPrice,
    slug,
    imageUrl,
    images: p.images && p.images.length > 0 ? p.images : [imageUrl],
    inventoryCount,
    averageRating,
    totalReviews,
    variants: p.variants ? p.variants.map(v => ({
      id: v.id,
      sku: v.sku,
      option1Value: v.option1Value,
      option2Value: v.option2Value,
      option3Value: v.option3Value,
      price: v.price || null,
      rawPrice: v.price,
      compareAtPrice: v.compareAtPrice || null,
      imageUrl: v.imageUrl || imageUrl,
      inventoryCount: v.inventoryCount
    })) : [],
  };
});
