// Routing decisions for the POC proxy. Pure functions, no I/O.
import { aspenwarePathToShop } from "./rewrite.mjs";

/** Path prefixes served by the new app (Account + Ecomm front end). */
export const APP_PREFIXES = ["/shop", "/account", "/switchback-assets"];

function hasPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(prefix + "/");
}

/** Extract the pathname from a raw request target without letting `//x` become a host. */
export function pathnameOf(rawUrl = "/") {
  const raw = String(rawUrl);
  if (raw.startsWith("//")) return raw.split(/[?#]/)[0];
  try {
    return new URL(raw, "http://proxy.invalid").pathname;
  } catch {
    return raw.split(/[?#]/)[0];
  }
}

/** True for Auth.js endpoints and /auth/login, which the proxy answers itself. */
export function isAuthPath(pathname) {
  return hasPrefix(pathname, "/api/auth") || pathname === "/auth/login";
}

export function isAppPath(pathname) {
  return APP_PREFIXES.some((p) => hasPrefix(pathname, p));
}

// Next dev-only endpoints that cannot carry the app's assetPrefix. They are routed by the
// page that asked for them (Referer), so the new app's dev overlay and image optimizer work.
function isRefererRouted(pathname) {
  return pathname.startsWith("/__nextjs") || pathname === "/_next/image";
}

/**
 * Decide who handles a request.
 * @param {string} rawUrl request target, e.g. "/shop/cart?x=1"
 * @param {{ referer?: string }} [headers]
 * @returns {"auth" | "app" | "legacy"}
 */
export function routeFor(rawUrl, { referer } = {}) {
  const pathname = pathnameOf(rawUrl);
  if (isAuthPath(pathname)) return "auth";
  if (isAppPath(pathname)) return "app";
  if (referer && isRefererRouted(pathname)) {
    try {
      if (isAppPath(new URL(referer).pathname)) return "app";
    } catch {
      // Malformed referer: fall back to legacy.
    }
  }
  return "legacy";
}

/**
 * True when a Next.js client-side navigation (an RSC fetch) crosses from one app to the other.
 * Each app's router only understands its own build's payloads: given the other app's payload it
 * silently stays on the page. Answering with a non-RSC response makes the Next client fall back to
 * a full page load, so links between the brochure site and the new app always work.
 * @param {string} rawUrl request target
 * @param {{ rsc?: string, referer?: string }} headers lower-cased request headers
 */
export function isCrossAppRsc(rawUrl, { rsc, referer } = {}) {
  const hasRscParam = /[?&]_rsc=/.test(String(rawUrl));
  if (rsc !== "1" && !hasRscParam) return false;
  if (!referer) return false;
  let fromPath;
  try {
    fromPath = new URL(referer).pathname;
  } catch {
    return false;
  }
  const target = pathnameOf(rawUrl);
  if (isAuthPath(target)) return false;
  return isAppPath(fromPath) !== isAppPath(target);
}

/**
 * Hostname redirects: shop.<host> and account.<host> are retired subdomains.
 * @param {string} hostHeader e.g. "shop.localhost:8080"
 * @param {string} rawUrl request target
 * @param {string} [proto] "http" or "https"
 * @returns {string | null} absolute 301 target, or null when no redirect applies
 */
export function hostRedirect(hostHeader, rawUrl = "/", proto = "http") {
  const host = String(hostHeader || "").toLowerCase();
  const m = /^(shop|account)\.(.+)$/.exec(host);
  if (!m) return null;
  const [, sub, rest] = m;
  if (sub === "account") return `${proto}://${rest}/account`;
  const raw = String(rawUrl);
  const path = raw.startsWith("/") ? raw : "/" + raw;
  return `${proto}://${rest}${aspenwarePathToShop(path)}`;
}
