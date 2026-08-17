import { Suspense } from "react";
import StorefrontFetcher from "./StorefrontFetcher";

export const metadata = {
  title: "Storefront Settings | Ashley's Admin",
};

function StorefrontSkeleton() {
  return (
    <div className="space-y-8 animate-pulse mt-8">
      <div className="h-48 bg-white border border-[#EAE5DF] rounded-sm w-full"></div>
      <div className="h-[400px] bg-white border border-[#EAE5DF] rounded-sm w-full"></div>
    </div>
  );
}

export default function AdminStorefrontPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#1A1A1A] mb-2">Storefront</h1>
        <p className="font-sans text-sm text-[#8A8784]">Manage your homepage layout, dynamic banners, and featured collections.</p>
      </div>
      
      <Suspense fallback={<StorefrontSkeleton />}>
        <StorefrontFetcher />
      </Suspense>
    </div>
  );
}
