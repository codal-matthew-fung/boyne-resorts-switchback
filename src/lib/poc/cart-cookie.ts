import { cookies } from "next/headers";
import { CART_COOKIE, parseCart, serializeCart, type CartItem } from "./cart";

/** The cart for this request. Reads cookies, so render callers inside Suspense. */
export async function readCart(): Promise<CartItem[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

/** Saves the cart. Only callable from a Server Action or Route Handler. */
export async function writeCart(items: readonly CartItem[]): Promise<void> {
  const store = await cookies();
  if (items.length === 0) {
    store.delete(CART_COOKIE);
    return;
  }
  store.set(CART_COOKIE, serializeCart(items), {
    path: "/",
    sameSite: "lax",
    // Not httpOnly: it holds no secrets, and the brochure site may want to read the count.
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}
