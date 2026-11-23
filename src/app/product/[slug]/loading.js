import ProductSkeleton from "@/components/products/ProductSkeleton";
import Container from "@/components/ui/Container";

/**
 * Route-level loading state for /product/[slug] (Spec LD-2)
 * Renders the inline ProductSkeleton immediately during route navigation.
 */
export default function ProductLoading() {
  return (
    <main className="w-full min-h-screen bg-[#F7F3EC] pt-6 sm:pt-8 pb-16">
      <Container className="mb-6 sm:mb-8">
        <div className="h-4 w-48 bg-[#E6DFD0] animate-pulse" />
      </Container>
      <ProductSkeleton />
    </main>
  );
}
