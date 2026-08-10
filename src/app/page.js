import ProductShowcase from '@/components/products/ProductShowcase';

export default function Home() {
  // Dummy data to test the adaptive logic
  const dummyProducts = [
    {
      id: 1,
      name: "The Signature Blush",
      description: "A highly pigmented, easily blendable blush for a natural radiant finish. Crafted with premium organic ingredients. Limited to 50 pieces.",
      price: "Rs. 2,500"
    },
    {
      id: 2,
      name: "Velvet Contour Stick",
      description: "Achieve perfect definition with this ultra-creamy contour stick. Designed for all-day wear without caking. First come first serve.",
      price: "Rs. 3,000"
    }
  ];

  return (
    <div className="w-full">
      <ProductShowcase products={dummyProducts} />
    </div>
  );
}
