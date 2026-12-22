import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  CART_ID_STORAGE_KEY,
  CART_STORAGE_KEY,
  COMPARE_STORAGE_KEY,
  isUuid,
  readJson,
  sanitizeIds,
  sanitizeItems,
  writeJson,
  type CartItem,
} from "@/lib/tpc.cart";

type CartValue = {
  items: CartItem[];
  cartId: string;
  count: number;
  hydrated: boolean;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
};

const CartContext = createContext<CartValue | null>(null);

function freshId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `c-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(sanitizeItems(readJson<unknown>(CART_STORAGE_KEY, [])));
    setCompareIds(sanitizeIds(readJson<unknown>(COMPARE_STORAGE_KEY, [])));
    const stored = window.localStorage.getItem(CART_ID_STORAGE_KEY);
    const id = isUuid(stored) ? stored : freshId();
    window.localStorage.setItem(CART_ID_STORAGE_KEY, id);
    setCartId(id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJson(CART_STORAGE_KEY, items);
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) writeJson(COMPARE_STORAGE_KEY, compareIds);
  }, [compareIds, hydrated]);

  const add = useCallback((productId: string, quantity = 1) => {
    setItems((current) => {
      const found = current.find((i) => i.product_id === productId);
      if (found) {
        return current.map((i) =>
          i.product_id === productId
            ? { ...i, quantity: Math.min(100, i.quantity + quantity) }
            : i,
        );
      }
      return [...current, { product_id: productId, quantity: Math.min(100, Math.max(1, quantity)) }];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((i) => i.product_id !== productId)
        : current.map((i) =>
            i.product_id === productId
              ? { ...i, quantity: Math.min(100, Math.max(1, Math.trunc(quantity))) }
              : i,
          ),
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((current) => current.filter((i) => i.product_id !== productId));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    const id = freshId();
    window.localStorage.setItem(CART_ID_STORAGE_KEY, id);
    setCartId(id);
  }, []);

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((current) =>
      current.includes(productId)
        ? current.filter((i) => i !== productId)
        : current.length >= 4
          ? current
          : [...current, productId],
    );
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const value = useMemo<CartValue>(
    () => ({
      items,
      cartId,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      hydrated,
      add,
      setQuantity,
      remove,
      clear,
      compareIds,
      toggleCompare,
      clearCompare,
    }),
    [items, cartId, hydrated, add, setQuantity, remove, clear, compareIds, toggleCompare, clearCompare],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
