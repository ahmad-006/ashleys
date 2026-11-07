import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [], // Array of product ids or minimal product objects { id, name, slug, price, imageUrl }

      isInWishlist: (productId) => {
        return get().items.some((item) => (typeof item === 'object' ? item.id === productId : item === productId));
      },

      toggleItem: (product) => {
        const productId = typeof product === 'object' ? product.id : product;
        const currentItems = get().items;
        const exists = currentItems.some((item) => (typeof item === 'object' ? item.id === productId : item === productId));

        if (exists) {
          set({
            items: currentItems.filter((item) => (typeof item === 'object' ? item.id !== productId : item !== productId)),
          });
          return false; // Removed
        } else {
          set({
            items: [...currentItems, typeof product === 'object' ? product : { id: productId }],
          });
          return true; // Added
        }
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => (typeof item === 'object' ? item.id !== productId : item !== productId)),
        }));
      },

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: 'ashleys-wishlist-storage',
    }
  )
);
