import Link from "next/link";
import { Button } from "@/components/Button";
import { SampleDataTag } from "@/components/SampleDataTag";
import { LinkButton } from "@/components/LinkButton";
import { Text } from "@/components/Text";
import { MAX_QTY, cartLines, cartSubtotalCents } from "@/lib/poc/cart";
import { readCart } from "@/lib/poc/cart-cookie";
import { formatPrice } from "@/lib/poc/products";
import { removeCartItemAction, updateCartItemAction } from "../actions";

const LINK =
  "font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/** Cart lines, quantity controls and subtotal. Reads the cart cookie, so render inside Suspense. */
export async function CartContents() {
  const items = await readCart();
  const lines = cartLines(items);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-component-md">
        <Text variant="body-lg">Your cart is empty.</Text>
        <LinkButton href="/shop">Browse the shop</LinkButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-component-xl">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Items in your cart</caption>
          <thead>
            <tr className="border-b border-border-default">
              <th
                scope="col"
                className="py-component-sm pr-component-md font-form-label text-form-label-sm"
              >
                Product
              </th>
              <th
                scope="col"
                className="py-component-sm pr-component-md font-form-label text-form-label-sm"
              >
                Price
              </th>
              <th
                scope="col"
                className="py-component-sm pr-component-md font-form-label text-form-label-sm"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="py-component-sm pr-component-md text-right font-form-label text-form-label-sm"
              >
                Total
              </th>
              <th scope="col" className="py-component-sm font-form-label text-form-label-sm">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => {
              const qtyId = `qty-${line.slug}`;
              return (
                <tr key={line.slug} className="border-b border-border-subtle align-middle">
                  <th
                    scope="row"
                    className="py-component-md pr-component-md text-left font-body text-body-md"
                  >
                    <Link href={`/shop/${line.slug}`} className={LINK}>
                      {line.product.name}
                    </Link>
                  </th>
                  <td className="py-component-md pr-component-md font-body text-body-md">
                    {formatPrice(line.product.priceCents)}
                  </td>
                  <td className="py-component-md pr-component-md">
                    <form
                      action={updateCartItemAction}
                      className="flex items-center gap-component-sm"
                    >
                      <input type="hidden" name="slug" value={line.slug} />
                      <label htmlFor={qtyId} className="sr-only">
                        {`Quantity for ${line.product.name}`}
                      </label>
                      <input
                        id={qtyId}
                        name="qty"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_QTY}
                        defaultValue={line.qty}
                        required
                        className="h-component-2xl w-20 rounded-input border border-border-default bg-default-surface-main px-component-sm font-body text-body-md text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                      />
                      <Button type="submit" variant="outline" size="sm">
                        Update
                        <span className="sr-only">{` quantity for ${line.product.name}`}</span>
                      </Button>
                    </form>
                  </td>
                  <td className="py-component-md pr-component-md text-right font-body text-body-md">
                    {formatPrice(line.lineTotalCents)}
                  </td>
                  <td className="py-component-md">
                    <form action={removeCartItemAction}>
                      <input type="hidden" name="slug" value={line.slug} />
                      <Button type="submit" variant="outline" color="destructive" size="sm">
                        Remove<span className="sr-only">{` ${line.product.name}`}</span>
                      </Button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-end gap-component-md">
        <div className="flex flex-wrap items-center gap-component-sm">
          <Text variant="heading-h5" as="p">
            {`Subtotal: ${formatPrice(cartSubtotalCents(items))}`}
          </Text>
          <SampleDataTag />
        </div>
        <Button type="button" size="lg" disabled aria-describedby="checkout-note">
          Checkout
        </Button>
        <Text variant="body-sm" as="p" id="checkout-note" className="text-subtle">
          Checkout happens here in R1 (Axess)
        </Text>
      </div>
    </div>
  );
}
