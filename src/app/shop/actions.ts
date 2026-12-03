"use server";

import { addItem, parseQty, removeItem, setQty } from "@/lib/poc/cart";
import { readCart, writeCart } from "@/lib/poc/cart-cookie";
import { getProduct, isProductSlug } from "@/lib/poc/products";

export type AddToCartState = { status: "idle" | "added" | "error"; message: string };

/** Adds a product to the `poc_cart` cookie. The header count updates with the refreshed page. */
export async function addToCartAction(
  _previous: AddToCartState,
  formData: FormData,
): Promise<AddToCartState> {
  const slug = String(formData.get("slug") ?? "");
  const qty = parseQty(formData.get("qty"));
  const product = getProduct(slug);
  if (!product || !isProductSlug(slug)) {
    return { status: "error", message: "That product is not available." };
  }
  if (!qty) {
    return { status: "error", message: "Choose a quantity from 1 to 10." };
  }

  await writeCart(addItem(await readCart(), slug, qty));
  return {
    status: "added",
    message: `Added ${qty} × ${product.name} to your cart.`,
  };
}

/** Sets a cart line's quantity. Zero removes it. */
export async function updateCartItemAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  const qty = parseQty(formData.get("qty"));
  if (!isProductSlug(slug) || qty === null) {
    return;
  }
  await writeCart(setQty(await readCart(), slug, qty));
}

export async function removeCartItemAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  if (!isProductSlug(slug)) {
    return;
  }
  await writeCart(removeItem(await readCart(), slug));
}
