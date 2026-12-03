import { cookies } from "next/headers";
import { CART_COOKIE, cartCount, parseCart } from "@/lib/poc/cart";

/** `{"count": n}` for the brochure site's cart badge. Never cached: it is per visitor. */
export async function GET() {
  const items = parseCart((await cookies()).get(CART_COOKIE)?.value);
  return Response.json(
    { count: cartCount(items) },
    { headers: { "cache-control": "no-store, private" } },
  );
}
