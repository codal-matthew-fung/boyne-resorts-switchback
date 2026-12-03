/**
 * Sample product catalog for the legacy integration POC. Slugs and categories match the real
 * Aspenware shop so links rewritten from the brochure site land on the right page. Prices and
 * descriptions are made up and are always shown as "Sample data".
 */

export const CATEGORY_SLUGS = [
  "single-ride",
  "unlimited-ticket",
  "skylift-park-admission",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  "single-ride": "Single Ride",
  "unlimited-ticket": "Unlimited Ticket",
  "skylift-park-admission": "SkyLift Park Admission",
};

export const PRODUCT_SLUGS = [
  "skylift-ripleys-combo",
  "skypark-annual-pass",
  "family-bundle",
  "digital-gatlinburg-skypark-gift-card",
  "gatlinburg-new-years-eve-event",
] as const;

export type ProductSlug = (typeof PRODUCT_SLUGS)[number];

export type Product = {
  slug: ProductSlug;
  name: string;
  summary: string;
  description: string;
  /** Sample price in cents. */
  priceCents: number;
  categories: CategorySlug[];
  /** Brochure page with more about this experience, when there is one. */
  brochure: { href: string; label: string } | null;
};

export const PRODUCTS: readonly Product[] = [
  {
    slug: "skylift-ripleys-combo",
    name: "SkyLift + Ripley's Combo",
    summary: "One SkyLift visit paired with a Ripley's attraction.",
    description:
      "Ride the SkyLift up Crockett Mountain, take in the views from the SkyDeck and SkyBridge, then head back into town for a Ripley's attraction. This sample product shows how a combo ticket appears in the new shop.",
    priceCents: 5495,
    categories: ["skylift-park-admission", "single-ride"],
    brochure: { href: "/skylift", label: "About the SkyLift" },
  },
  {
    slug: "skypark-annual-pass",
    name: "SkyPark Annual Pass",
    summary: "Visit the SkyPark again and again through the season.",
    description:
      "A sample annual pass for frequent visitors. In the POC it behaves like any other cart item, so the account and cart flows can be shown end to end.",
    priceCents: 9900,
    categories: ["unlimited-ticket"],
    brochure: { href: "/tickets", label: "Ticket information" },
  },
  {
    slug: "family-bundle",
    name: "Family Bundle",
    summary: "Admission for a family visiting together.",
    description:
      "A sample bundle that groups several admissions into one cart item. Real bundle contents and rules come from Axess in R1.",
    priceCents: 12900,
    categories: ["skylift-park-admission"],
    brochure: { href: "/tickets", label: "Ticket information" },
  },
  {
    slug: "digital-gatlinburg-skypark-gift-card",
    name: "Digital Gatlinburg SkyPark Gift Card",
    summary: "A digital gift card, delivered by email.",
    description:
      "A sample digital gift card. The amount is fixed in the POC so the cart totals stay simple.",
    priceCents: 2500,
    categories: [],
    brochure: null,
  },
  {
    slug: "gatlinburg-new-years-eve-event",
    name: "Gatlinburg New Year's Eve Event",
    summary: "An evening ticket for the New Year's Eve event.",
    description:
      "A sample event ticket. Dates, times and availability are placeholders and do not reflect a real event schedule.",
    priceCents: 5900,
    categories: ["single-ride"],
    brochure: { href: "/events", label: "Events" },
  },
];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

export function isProductSlug(value: string): value is ProductSlug {
  return (PRODUCT_SLUGS as readonly string[]).includes(value);
}

export function getProduct(slug: string): Product | null {
  return PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export type CategoryFilter =
  | { kind: "all" }
  | { kind: "category"; slug: CategorySlug; label: string }
  | { kind: "unknown"; requested: string };

/** Reads the `?category=` value. Unknown categories show every product with a note. */
export function parseCategory(value: string | string[] | undefined): CategoryFilter {
  const requested = (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  if (!requested) {
    return { kind: "all" };
  }
  if (isCategorySlug(requested)) {
    return { kind: "category", slug: requested, label: CATEGORY_LABELS[requested] };
  }
  return { kind: "unknown", requested };
}

export function productsFor(filter: CategoryFilter): readonly Product[] {
  if (filter.kind !== "category") {
    return PRODUCTS;
  }
  return PRODUCTS.filter((product) => product.categories.includes(filter.slug));
}

const PRICE_FORMAT = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(cents: number): string {
  return PRICE_FORMAT.format(cents / 100);
}
