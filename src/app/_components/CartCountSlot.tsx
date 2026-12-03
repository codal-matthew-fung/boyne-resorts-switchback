import { CartLink } from "@/components/CartLink";
import { cartCount } from "@/lib/poc/cart";
import { readCart } from "@/lib/poc/cart-cookie";

/** Reads the cart cookie for this request and renders the header cart link. Wrap in Suspense. */
export async function CartCountSlot() {
  const items = await readCart();
  return <CartLink count={cartCount(items)} />;
}
