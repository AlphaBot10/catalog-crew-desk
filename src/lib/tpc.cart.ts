export type CartItem = { product_id: string; quantity: number };

const CART_KEY = "tpc-cart";
const CART_ID_KEY = "tpc-cart-id";
const COMPARE_KEY = "tpc-compare";

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — state stays in memory for this visit */
  }
}

export const CART_STORAGE_KEY = CART_KEY;
export const CART_ID_STORAGE_KEY = CART_ID_KEY;
export const COMPARE_STORAGE_KEY = COMPARE_KEY;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (i): i is CartItem =>
      typeof i === "object" &&
      i !== null &&
      isUuid((i as CartItem).product_id) &&
      Number.isInteger((i as CartItem).quantity) &&
      (i as CartItem).quantity > 0,
  );
}

export function sanitizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((i): i is string => isUuid(i));
}
