/**
 * The POC cart lives in the `poc_cart` cookie as JSON: `[{"slug": "...", "qty": 1}]`.
 * These functions are pure so they can be unit tested; cookie reads and writes live in
 * `cart-cookie.ts`.
 */
import { getProduct, isProductSlug, type Product, type ProductSlug } from "./products";

export const CART_COOKIE = "poc_cart";
export const MAX_QTY = 10;

export type CartItem = { slug: ProductSlug; qty: number };
export type CartLine = CartItem & { product: Product; lineTotalCents: number };

function clampQty(value: number): number {
  return Math.min(MAX_QTY, Math.max(0, Math.trunc(value)));
}

/** Reads a quantity from form input. Anything that is not a whole number becomes null. */
export function parseQty(value: FormDataEntryValue | null | undefined): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
    return null;
  }
  return clampQty(Number(value));
}

/**
 * Parses the cookie value. Unknown products, bad quantities and malformed JSON are dropped, so
 * a tampered or stale cookie never breaks the page. Duplicate slugs are merged.
 */
export function parseCart(raw: string | null | undefined): CartItem[] {
  if (!raw) {
    return [];
  }

  let data: unknown;
  try {
    data = JSON.parse(raw.startsWith("%") ? decodeURIComponent(raw) : raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) {
    return [];
  }

  const items: CartItem[] = [];
  for (const entry of data) {
    if (typeof entry !== "object" || entry === null) continue;
    const { slug, qty } = entry as { slug?: unknown; qty?: unknown };
    if (typeof slug !== "string" || !isProductSlug(slug)) continue;
    if (typeof qty !== "number" || !Number.isFinite(qty)) continue;
    const existing = items.find((item) => item.slug === slug);
    if (existing) {
      existing.qty = clampQty(existing.qty + qty);
    } else if (clampQty(qty) > 0) {
      items.push({ slug, qty: clampQty(qty) });
    }
  }
  return items.filter((item) => item.qty > 0);
}

export function serializeCart(items: readonly CartItem[]): string {
  return JSON.stringify(items.map(({ slug, qty }) => ({ slug, qty })));
}

export function addItem(items: readonly CartItem[], slug: ProductSlug, qty: number): CartItem[] {
  const existing = items.find((item) => item.slug === slug);
  if (existing) {
    return setQty(items, slug, existing.qty + qty);
  }
  const clamped = clampQty(qty);
  return clamped > 0 ? [...items, { slug, qty: clamped }] : [...items];
}

/** Sets a line's quantity. Zero removes the line. */
export function setQty(items: readonly CartItem[], slug: ProductSlug, qty: number): CartItem[] {
  const clamped = clampQty(qty);
  return items
    .map((item) => (item.slug === slug ? { ...item, qty: clamped } : item))
    .filter((item) => item.qty > 0);
}

export function removeItem(items: readonly CartItem[], slug: ProductSlug): CartItem[] {
  return items.filter((item) => item.slug !== slug);
}

export function cartCount(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.qty, 0);
}

export function cartLines(items: readonly CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = getProduct(item.slug);
    return product ? [{ ...item, product, lineTotalCents: product.priceCents * item.qty }] : [];
  });
}

export function cartSubtotalCents(items: readonly CartItem[]): number {
  return cartLines(items).reduce((total, line) => total + line.lineTotalCents, 0);
}
