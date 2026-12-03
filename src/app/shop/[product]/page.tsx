import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SampleDataTag } from "@/components/SampleDataTag";
import { SiteLink } from "@/components/SiteLink";
import { Text } from "@/components/Text";
import { CATEGORY_LABELS, PRODUCTS, formatPrice, getProduct } from "@/lib/poc/products";
import { AddToCartForm } from "../_components/AddToCartForm";
import { PlanYourVisit } from "../_components/PlanYourVisit";

// Every sample product is prerendered. Unknown slugs render the shop not-found page.
// Blocking (not streamed) so an unknown slug gets a real 404 status rather than a 200 shell.
export const instant = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ product: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[product]">): Promise<Metadata> {
  const product = getProduct((await params).product);
  return { title: product ? product.name : "Product not found" };
}

export default async function ProductPage({ params }: PageProps<"/shop/[product]">) {
  const product = getProduct((await params).product);
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-component-xl px-component-xl py-component-2xl">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: product.name },
        ]}
      />
      <div className="grid grid-cols-1 gap-component-2xl lg:grid-cols-[1fr_18rem]">
        <article className="flex flex-col gap-component-lg">
          {product.categories.length > 0 && (
            <Text variant="eyebrow-md" className="text-eyebrow">
              {product.categories.map((slug) => CATEGORY_LABELS[slug]).join(" · ")}
            </Text>
          )}
          <Text variant="heading-h1">{product.name}</Text>
          <div className="flex flex-wrap items-center gap-component-sm">
            <Text variant="heading-h4" as="p">
              {formatPrice(product.priceCents)}
            </Text>
            <SampleDataTag label="Sample price" />
          </div>
          <Text variant="body-lg" className="max-w-prose">
            {product.description}
          </Text>
          <AddToCartForm slug={product.slug} />
          {product.brochure && (
            <Text variant="body-md" as="p">
              {"Want to know more first? "}
              <SiteLink
                href={product.brochure.href}
                className="font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
              >
                {product.brochure.label}
              </SiteLink>
            </Text>
          )}
        </article>
        <PlanYourVisit />
      </div>
    </div>
  );
}
