"use client";
import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/store/useCartStore';
import { getCartFromDb, syncCartToDb, mergeCartWithDb } from '@/app/actions/cart';

export default function CartSync() {
  const { data: session, status } = useSession();
  const items = useCartStore(state => state.items);
  const setItems = useCartStore(state => state.setItems);
  
  const isInitialLoad = useRef(true);
  const lastSyncedItemsStr = useRef(JSON.stringify(items));

  // Handle Hydration from DB when user logs in
  useEffect(() => {
    if (status === 'authenticated') {
      // We no longer merge here. Merging happens during LoginForm/RegisterForm submission.
      // Here we just pull the master state from the database.
      getCartFromDb().then((dbCart) => {
        if (dbCart?.items) {
          setItems(dbCart.items);
          lastSyncedItemsStr.current = JSON.stringify(dbCart.items);
        }
      });
    }
  }, [status, setItems]);

  // Handle syncing to DB whenever local items change
  useEffect(() => {
    if (status !== 'authenticated') return;
    
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    const currentItemsStr = JSON.stringify(items);
    if (currentItemsStr !== lastSyncedItemsStr.current) {
      // Debounce the sync to avoid spamming the database if user clicks quantity +/- rapidly
      const timeoutId = setTimeout(() => {
        syncCartToDb(items).then(() => {
           lastSyncedItemsStr.current = currentItemsStr;
        });
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }, [items, status]);

  // This component doesn't render any UI
  return null;
}
