import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { Text } from "@/components/Text";
import {
  CATEGORY_LABELS,
  CATEGORY_SLUGS,
  parseCategory,
  productsFor,
  type CategoryFilter,
} from "@/lib/poc/products";

export type ShopResultsProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CHIP =
  "inline-flex items-center rounded-pill border px-component-md py-component-xs font-navigation text-navigation-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

function chipClass(active: boolean): string {
  return active
    ? `${CHIP} border-border-strong bg-inverse-surface-main text-inverse-primary`
    : `${CHIP} border-border-subtle text-primary hover:bg-default-surface-subtle`;
}

/** The filter and product grid. Reads `?category=`, so it renders inside Suspense. */
export async function ShopResults({ searchParams }: ShopResultsProps) {
  const filter: CategoryFilter = parseCategory((await searchParams).category);
  const products = productsFor(filter);
  const activeSlug = filter.kind === "category" ? filter.slug : null;

  return (
    <div className="flex flex-col gap-component-xl">
      <nav aria-label="Categories">
        <ul className="flex flex-wrap gap-component-sm">
          <li>
            <Link
              href="/shop"
              className={chipClass(activeSlug === null)}
              aria-current={activeSlug === null ? "page" : undefined}
            >
              All
            </Link>
          </li>
          {CATEGORY_SLUGS.map((slug) => (
            <li key={slug}>
              <Link
                href={`/shop?category=${slug}`}
                className={chipClass(activeSlug === slug)}
                aria-current={activeSlug === slug ? "page" : undefined}
              >
                {CATEGORY_LABELS[slug]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {filter.kind === "unknown" && (
        <Text
          variant="body-md"
          as="p"
          role="note"
          className="border-l-4 border-status-info-strong bg-status-info-subtle p-component-md text-status-info-strong"
        >
          {`We could not find the category "${filter.requested}", so all products are shown.`}
        </Text>
      )}

      <Text variant="body-sm" as="p" className="text-subtle">
        {filter.kind === "category"
          ? `${products.length} ${products.length === 1 ? "product" : "products"} in ${filter.label}`
          : `${products.length} products`}
      </Text>

      <ul className="grid grid-cols-1 gap-component-lg sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
