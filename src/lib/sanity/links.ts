/**
 * Turns links authored in Sanity into hrefs that work on the shared domain.
 *
 * The brochure site and this app share one origin behind the proxy (Azure Front Door in
 * production). Brochure pages are plain relative paths. Aspenware shop links become `/shop`
 * paths served by this app, using the same mapping as the proxy's link rewriting.
 */

export const ASPENWARE_SHOP_HOST = "shop.gatlinburgskypark.com";

/** Origins of the brochure site that should become relative links. */
const BROCHURE_ORIGINS = new Set(["http://localhost:3000", "https://localhost:3000"]);

/** Top-level paths owned by this app. Everything else belongs to the brochure site. */
const APP_PATH_PREFIXES = ["/shop", "/account"];

export type ResolvedLink = {
  href: string;
  /** True when the link leaves the shared domain, so it should open as a normal external link. */
  external: boolean;
};

/**
 * Maps an Aspenware shop URL to the matching `/shop` path. Returns null when the URL is not
 * an Aspenware shop URL.
 *
 * - `/cart` -> `/shop/cart`
 * - `/{l|s}/<anything>/p/<slug>` -> `/shop/<slug>` (query dropped)
 * - `/{l|s}/<anything>/c/<category>` -> `/shop?category=<category>`
 * - anything else on that host -> `/shop`
 */
export function toShopPath(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname !== ASPENWARE_SHOP_HOST) {
    return null;
  }

  const path = parsed.pathname.replace(/\/+$/, "");
  if (path === "/cart") {
    return "/shop/cart";
  }

  const product = /^\/[ls]\/.+\/p\/([^/]+)$/.exec(path);
  if (product) {
    return `/shop/${product[1]}`;
  }

  const category = /^\/[ls]\/.+\/c\/([^/]+)$/.exec(path);
  if (category) {
    // The segment is already URL encoded, so it is copied as is.
    return `/shop?category=${category[1]}`;
  }

  return "/shop";
}

/** True when the href is a path served by this app, so client-side navigation can be used. */
export function isAppPath(href: string): boolean {
  return APP_PATH_PREFIXES.some(
    (prefix) =>
      href === prefix ||
      href.startsWith(`${prefix}/`) ||
      href.startsWith(`${prefix}?`) ||
      href.startsWith(`${prefix}#`),
  );
}

/** Builds the relative path for a Sanity document slug. A missing slug is the homepage. */
export function internalPath(slug: string | null | undefined): string {
  const trimmed = (slug ?? "").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/";
}

/**
 * Resolves an external URL from Sanity: Aspenware becomes `/shop`, the brochure origin becomes
 * relative, anything else stays absolute and external.
 */
export function resolveExternalUrl(url: string): ResolvedLink {
  const shopPath = toShopPath(url);
  if (shopPath) {
    return { href: shopPath, external: false };
  }

  try {
    const parsed = new URL(url);
    if (BROCHURE_ORIGINS.has(parsed.origin)) {
      return { href: `${parsed.pathname}${parsed.search}${parsed.hash}`, external: false };
    }
  } catch {
    // Not an absolute URL. A relative path is already on the shared domain.
    if (url.startsWith("/")) {
      return { href: url, external: false };
    }
  }

  return { href: url, external: true };
}
