"use client";
import { createContext, useContext, useState, useCallback } from 'react';

const QuickViewContext = createContext();

export function QuickViewProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState(null);

  const openQuickView = useCallback((productData) => {
    setProduct(productData);
    setIsOpen(true);
  }, []);

  const closeQuickView = useCallback(() => {
    setIsOpen(false);
    // Wait for the exit animation to finish before clearing data
    setTimeout(() => {
      setProduct(null);
    }, 300);
  }, []);

  return (
    <QuickViewContext.Provider value={{ isOpen, product, openQuickView, closeQuickView }}>
      {children}
    </QuickViewContext.Provider>
  );
}

export const useQuickView = () => {
  const context = useContext(QuickViewContext);
  if (context === undefined) {
    throw new Error('useQuickView must be used within a QuickViewProvider');
  }
  return context;
};
