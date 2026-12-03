// The hand-off toggle (see the R1 proposal, "Driving traffic with a feature toggle").
// One value per environment, read once at start-up from HANDOFF:
//   new        /shop and /account are served by the new app, Aspenware links are rewritten
//   aspenware  today's behaviour and the rollback state: /shop goes to Aspenware,
//              /account goes to the brochure site's own /myaccount, links are left alone
// Pure functions, no I/O.
import { ASPENWARE_HOST } from "./rewrite.mjs";

export const HANDOFFS = ["new", "aspenware"];

/** Validate the HANDOFF setting. Unset means "new"; anything unknown is an error. */
export function parseHandoff(value) {
  const v = String(value ?? "")
    .trim()
    .toLowerCase();
  if (v === "") return "new";
  if (HANDOFFS.includes(v)) return v;
  throw new Error(`HANDOFF must be one of ${HANDOFFS.join(", ")} (got "${value}")`);
}

// Aspenware paths that do not follow the default /l/skylift-tickets/p/<slug> shape.
const ASPENWARE_PRODUCT_PATHS = {
  "family-bundle": "/s/skylift-tickets/p/family-bundle",
};

/** Map a new-app shop path (e.g. `/shop/family-bundle`) to the matching Aspenware URL. */
export function shopPathToAspenware(rawUrl = "/shop") {
  const url = new URL(String(rawUrl), "http://proxy.invalid");
  const base = `https://${ASPENWARE_HOST}`;
  const segs = url.pathname.split("/").filter(Boolean).slice(1); // drop "shop"
  if (segs.length === 0) {
    const category = url.searchParams.get("category");
    return category ? `${base}/l/skylift-tickets/c/${encodeURIComponent(category)}` : `${base}/`;
  }
  if (segs.length === 1 && segs[0] === "cart") return `${base}/cart`;
  if (segs.length === 1) {
    return base + (ASPENWARE_PRODUCT_PATHS[segs[0]] ?? `/l/skylift-tickets/p/${segs[0]}`);
  }
  return `${base}/`;
}

function hasPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(prefix + "/");
}

/**
 * Where a request goes instead, when the hand-off is not the new app.
 * @param {string} rawUrl request target
 * @param {"new"|"aspenware"} handoff
 * @returns {string | null} redirect target, or null to route normally
 */
export function handoffRedirect(rawUrl, handoff) {
  if (handoff !== "aspenware") return null;
  const pathname = new URL(String(rawUrl), "http://proxy.invalid").pathname;
  if (hasPrefix(pathname, "/shop")) return shopPathToAspenware(rawUrl);
  if (hasPrefix(pathname, "/account")) return "/myaccount";
  return null;
}

/**
 * Retired hostnames while the hand-off is off: shop.<host> is still Aspenware's own host,
 * and account.<host> goes to the brochure site's /myaccount.
 */
export function aspenwareHostRedirect(hostHeader, rawUrl = "/", proto = "http") {
  const m = /^(shop|account)\.(.+)$/.exec(String(hostHeader || "").toLowerCase());
  if (!m) return null;
  const [, sub, rest] = m;
  if (sub === "account") return `${proto}://${rest}/myaccount`;
  const raw = String(rawUrl);
  return `https://${ASPENWARE_HOST}${raw.startsWith("/") ? raw : "/" + raw}`;
}
