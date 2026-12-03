import { SampleDataTag } from "@/components/SampleDataTag";
import { SiteLink } from "@/components/SiteLink";
import { Text } from "@/components/Text";
import { SAMPLE_ORDERS, SAMPLE_PASSES, firstName } from "@/lib/poc/account";
import { getCurrentUserOrRedirect } from "@/lib/poc/current-user";
import { formatPrice } from "@/lib/poc/products";

const LINK =
  "font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";
const PANEL =
  "flex flex-col gap-component-md border border-border-subtle bg-default-surface-raised p-component-lg";
const CELL = "py-component-sm pr-component-md font-body text-body-sm";
const HEAD = "py-component-sm pr-component-md font-form-label text-form-label-sm";

// Reads the session, so it must render inside Suspense.
export async function AccountContent() {
  const user = await getCurrentUserOrRedirect("/account");

  return (
    <div className="flex flex-col gap-component-2xl">
      <div className="flex flex-col gap-component-sm">
        <Text variant="heading-h1">{`Hi, ${firstName(user.name)}`}</Text>
        {user.email && (
          <Text variant="body-lg" className="text-subtle">
            {`Signed in as ${user.email}`}
          </Text>
        )}
      </div>

      <div className="grid grid-cols-1 gap-component-xl lg:grid-cols-2">
        <section aria-labelledby="orders-heading" className={PANEL}>
          <div className="flex flex-wrap items-center gap-component-sm">
            <Text variant="heading-h4" as="h2" id="orders-heading">
              Orders
            </Text>
            <SampleDataTag />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Sample orders</caption>
              <thead>
                <tr className="border-b border-border-default">
                  <th scope="col" className={HEAD}>
                    Order
                  </th>
                  <th scope="col" className={HEAD}>
                    Placed
                  </th>
                  <th scope="col" className={HEAD}>
                    Items
                  </th>
                  <th scope="col" className={HEAD}>
                    Status
                  </th>
                  <th scope="col" className={`${HEAD} text-right`}>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ORDERS.map((order) => (
                  <tr key={order.number} className="border-b border-border-subtle">
                    <th scope="row" className={`${CELL} text-left`}>
                      {order.number}
                    </th>
                    <td className={CELL}>{order.placedOn}</td>
                    <td className={CELL}>{order.items}</td>
                    <td className={CELL}>{order.status}</td>
                    <td className={`${CELL} text-right`}>{formatPrice(order.totalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="passes-heading" className={PANEL}>
          <div className="flex flex-wrap items-center gap-component-sm">
            <Text variant="heading-h4" as="h2" id="passes-heading">
              Passes
            </Text>
            <SampleDataTag />
          </div>
          <ul className="flex flex-col gap-component-md">
            {SAMPLE_PASSES.map((pass) => (
              <li key={pass.name} className="flex flex-col gap-component-xs">
                <Text variant="heading-h6" as="p">
                  {pass.name}
                </Text>
                <Text variant="body-sm" as="p">
                  {`${pass.status} · valid through ${pass.validThrough} · ${pass.holder}`}
                </Text>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="next-heading" className="flex flex-col gap-component-sm">
        <Text variant="heading-h5" as="h2" id="next-heading">
          Keep exploring
        </Text>
        <ul className="flex flex-wrap gap-component-xl">
          <li>
            <SiteLink href="/shop" className={LINK}>
              Shop tickets and passes
            </SiteLink>
          </li>
          <li>
            <SiteLink href="/faq" className={LINK}>
              Frequently asked questions
            </SiteLink>
          </li>
        </ul>
      </section>
    </div>
  );
}
