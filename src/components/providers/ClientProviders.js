"use client";
import { QuickViewProvider } from '@/context/QuickViewContext';
import QuickViewModal from '@/components/products/QuickViewModal';
import { SessionProvider } from 'next-auth/react';

export default function ClientProviders({ children }) {
  return (
    <SessionProvider>
      <QuickViewProvider>
        {children}
        {/* Mounted globally, hidden until triggered */}
        <QuickViewModal />
      </QuickViewProvider>
    </SessionProvider>
  );
}
