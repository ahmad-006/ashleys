import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      // Actions
      addItem: (newItem) => {
        const { product, variant, quantity = 1 } = newItem;
        
        // Generate a unique ID for the cart item based on product and variant
        const cartItemId = variant ? `${product.id}-${variant.id}` : `${product.id}-base`;

        set((state) => {
          const existingItemIndex = state.items.findIndex(item => item.cartItemId === cartItemId);

          if (existingItemIndex >= 0) {
            // Item exists, update quantity
            const updatedItems = [...state.items];
            updatedItems[existingItemIndex].quantity += quantity;
            return { items: updatedItems, isOpen: true }; // Open drawer on add
          } else {
            // New item
            const cartItem = {
              cartItemId,
              productId: product.id,
              variantId: variant?.id || null,
              product,
              variant,
              quantity
            };
            return { items: [...state.items, cartItem], isOpen: true }; // Open drawer on add
          }
        });
      },

      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter(item => item.cartItemId !== cartItemId)
        }));
      },

      updateQuantity: (cartItemId, newQuantity) => {
        if (newQuantity < 1) return; // Prevent 0 or negative
        set((state) => ({
          items: state.items.map(item => 
            item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
          )
        }));
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      
      setCartOpen: (isOpen) => set({ isOpen }),

      setItems: (items) => set({ items }),
    }),
    {
      name: 'ashleys-cart-storage',
      // Only persist the items, we don't want the drawer to stay open across reloads
      partialize: (state) => ({ items: state.items })
    }
  )
);
