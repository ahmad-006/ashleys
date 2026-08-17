import { Suspense } from "react";
import OrdersFetcher from "./OrdersFetcher";

export const metadata = {
  title: "Manage Orders | Admin | Ashley's",
};

export default function AdminOrdersPage() {
  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="text-2xl font-serif text-[#1A1A1A] mb-6">Order Management</h1>
      <Suspense fallback={
        <div className="space-y-4 animate-pulse mt-4">
          <div className="h-10 bg-[#F4F1ED] rounded w-1/4"></div>
          <div className="h-64 bg-white border border-[#EAE5DF] rounded-xl w-full"></div>
        </div>
      }>
        <OrdersFetcher />
      </Suspense>
    </div>
  );
}
