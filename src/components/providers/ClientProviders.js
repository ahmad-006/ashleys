"use client";
import { QuickViewProvider } from '@/context/QuickViewContext';
import QuickViewModal from '@/components/products/QuickViewModal';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'sonner';

export default function ClientProviders({ children }) {
  return (
    <SessionProvider>
      <QuickViewProvider>
        {children}
        {/* Mounted globally, hidden until triggered */}
        <QuickViewModal />
        <Toaster 
          position="bottom-center" 
          toastOptions={{
            style: {
              background: '#1A1A1A',
              color: '#fff',
              border: 'none',
              fontFamily: 'inherit',
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }
          }} 
        />
      </QuickViewProvider>
    </SessionProvider>
  );
}
