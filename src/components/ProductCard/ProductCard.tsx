import Link from "next/link";
import { SampleDataTag } from "@/components/SampleDataTag";
import { Text } from "@/components/Text";
import { CATEGORY_LABELS, formatPrice, type Product } from "@/lib/poc/products";

export type ProductCardProps = {
  product: Product;
};

/** A product in the shop grid. The name links to the product page. */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="flex h-full flex-col gap-component-md border border-border-subtle bg-default-surface-raised p-component-lg">
      {product.categories.length > 0 && (
        <Text variant="eyebrow-md" className="text-eyebrow">
          {product.categories.map((slug) => CATEGORY_LABELS[slug]).join(" · ")}
        </Text>
      )}
      <Text variant="heading-h5" as="h2">
        <Link
          href={`/shop/${product.slug}`}
          className="text-primary underline-offset-4 hover:text-link-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          {product.name}
        </Link>
      </Text>
      <Text variant="body-md" className="text-subtle">
        {product.summary}
      </Text>
      <div className="mt-auto flex flex-wrap items-center gap-component-sm">
        <Text variant="heading-h6" as="p">
          {formatPrice(product.priceCents)}
        </Text>
        <SampleDataTag label="Sample price" />
      </div>
    </article>
  );
}
