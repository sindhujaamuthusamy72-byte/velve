import { useCallback, useEffect, useMemo, useState } from 'react';
import { COMPLIMENTARY_GIFT } from '../constants/shop';
import { BagContext } from './useBag';

const BAG_STORAGE_KEY = 'velve_shopping_bag_v1';

function readStoredBag() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.lineKey === 'string' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

export function BagProvider({ children }) {
  const [items, setItems] = useState(readStoredBag);
  const [isBagOpen, setIsBagOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode failures gracefully
    }
  }, [items]);

  const openBag = useCallback(() => setIsBagOpen(true), []);
  const closeBag = useCallback(() => setIsBagOpen(false), []);

  const addItem = useCallback((product, shade = null, quantity = 1) => {
    const qty = Math.max(1, Math.min(99, Math.round(quantity || 1)));
    const shadeName = shade?.name || null;
    const lineKey = `${product.id}::${shadeName || 'default'}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.lineKey === lineKey);
      if (existingIndex !== -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Math.min(99, item.quantity + qty) }
            : item
        );
      }

      return [
        ...prev,
        {
          lineKey,
          id: product.id,
          name: product.name,
          type: product.type,
          price: product.price,
          image: product.image || null,
          shade: shade ? { name: shade.name, hex: shade.hex } : null,
          quantity: qty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((lineKey, nextQty) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((item) => item.lineKey !== lineKey));
      return;
    }
    const clamped = Math.max(1, Math.min(99, Math.round(nextQty)));
    setItems((prev) =>
      prev.map((item) =>
        item.lineKey === lineKey ? { ...item, quantity: clamped } : item
      )
    );
  }, []);

  const removeItem = useCallback((lineKey) => {
    setItems((prev) => prev.filter((item) => item.lineKey !== lineKey));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const hasComplimentaryGift = items.length > 0;
  const complimentaryGift = hasComplimentaryGift ? COMPLIMENTARY_GIFT : null;

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      hasComplimentaryGift,
      complimentaryGift,
      isBagOpen,
      openBag,
      closeBag,
      addItem,
      updateQuantity,
      removeItem,
      clearBag,
    }),
    [
      items,
      totalCount,
      subtotal,
      hasComplimentaryGift,
      complimentaryGift,
      isBagOpen,
      openBag,
      closeBag,
      addItem,
      updateQuantity,
      removeItem,
      clearBag,
    ]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}
