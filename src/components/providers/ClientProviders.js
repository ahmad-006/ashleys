"use client";
import { QuickViewProvider } from '@/context/QuickViewContext';
import QuickViewModal from '@/components/products/QuickViewModal';

export default function ClientProviders({ children }) {
  return (
    <QuickViewProvider>
      {children}
      {/* Mounted globally, hidden until triggered */}
      <QuickViewModal />
    </QuickViewProvider>
  );
}
