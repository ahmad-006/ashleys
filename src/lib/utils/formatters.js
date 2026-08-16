export const formatProducts = (products) => products.map(p => {
  const totalReviews = p.reviews?.length || 0;
  const averageRating = totalReviews > 0 
    ? (p.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    rawPrice: p.price,
    compareAtPrice: p.compareAtPrice,
    slug: p.slug,
    imageUrl: p.imageUrl,
    images: p.images || [],
    inventoryCount: p.inventoryCount ?? 10,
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
      imageUrl: v.imageUrl,
      inventoryCount: v.inventoryCount
    })) : [],
  };
});
