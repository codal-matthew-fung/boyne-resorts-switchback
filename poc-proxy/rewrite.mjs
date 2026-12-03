// Link rewriting for legacy (brochure site) responses. Pure functions, no I/O.
//
// Rules (see poc-contract.md, "Link rewriting"):
//   https://shop.gatlinburgskypark.com/cart                      -> /shop/cart
//   https://shop.gatlinburgskypark.com/{l|s}/<any>/p/<slug>[?q]  -> /shop/<slug>
//   https://shop.gatlinburgskypark.com/{l|s}/<any>/c/<cat>[?q]   -> /shop?category=<cat>
//   https://shop.gatlinburgskypark.com[/anything else]           -> /shop
//   http(s)://localhost:3000[/path]                              -> /path (or / for the bare origin)
//
// URLs are matched in plain form and in the escaped forms that appear inside RSC payloads,
// inline scripts and JSON: `https:\/\/host\/a\/b`, `\"https://...\"`, `\\\"https://...\\\"`.

export const ASPENWARE_HOST = "shop.gatlinburgskypark.com";

// A slash, optionally preceded by any number of escaping backslashes (`/`, `\/`, `\\/`).
const SLASH = String.raw`\\*\/`;
// Characters allowed inside a path segment (no quotes, backslashes, `?`, `#`, `<`).
const SEGMENT = String.raw`[A-Za-z0-9\-._~%!$*+,;=:@]*`;
// A query string: `?` (or its ? escape), then anything up to a quote, space, `<`, `>`
// or backslash. `&` (escaped `&`) is allowed inside.
const QUERY = String.raw`(?:\?|\\u003[fF])(?:[^\s"'<>\\#]|\\u0026)*`;
const FRAGMENT = String.raw`#(?:[^\s"'<>\\])*`;

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function aspenwareRegExp() {
  return new RegExp(
    String.raw`https?:(?:${SLASH}){2}${escapeRegExp(ASPENWARE_HOST)}(?![A-Za-z0-9-]|\.[A-Za-z0-9])` +
      String.raw`((?:${SLASH}${SEGMENT})*)(${QUERY})?(${FRAGMENT})?`,
    "g",
  );
}

function originRegExp(host) {
  return new RegExp(String.raw`https?:(?:${SLASH}){2}${escapeRegExp(host)}(?![0-9A-Za-z.-])`, "g");
}

/**
 * Map an Aspenware path (e.g. `/l/skylift-tickets/p/family-bundle?x=1`) to the new app path.
 * Query strings and fragments are dropped. Escaping backslashes are tolerated.
 */
export function aspenwarePathToShop(pathAndQuery = "/") {
  const path = String(pathAndQuery).replace(/\\/g, "").split(/[?#]/)[0];
  const segs = path.split("/").filter(Boolean);
  if (segs.length === 1 && segs[0].toLowerCase() === "cart") return "/shop/cart";
  if (segs.length >= 4 && (segs[0] === "l" || segs[0] === "s")) {
    const kind = segs[segs.length - 2];
    const value = segs[segs.length - 1];
    if (kind === "p") return `/shop/${value}`;
    if (kind === "c") return `/shop?category=${value}`;
  }
  return "/shop";
}

/**
 * Find every rewrite in `text`. Returns sorted, non-overlapping edits
 * `{ start, end, text }` (offsets into `text`).
 *
 * @param {string} text
 * @param {{ legacyHosts?: string[], aspenware?: boolean }} [opts] hosts whose absolute URLs
 *   become relative; `aspenware: false` leaves Aspenware links alone (hand-off toggle off)
 */
export function findLinkEdits(text, { legacyHosts = ["localhost:3000"], aspenware = true } = {}) {
  const edits = [];
  if (aspenware) {
    for (const m of text.matchAll(aspenwareRegExp())) {
      edits.push({ start: m.index, end: m.index + m[0].length, text: aspenwarePathToShop(m[1]) });
    }
  }
  for (const host of legacyHosts) {
    for (const m of text.matchAll(originRegExp(host))) {
      const end = m.index + m[0].length;
      // Bare origin (nothing or a non-slash follows) becomes "/", otherwise just strip it.
      const followedBySlash = /^\\*\//.test(text.slice(end, end + 8));
      edits.push({ start: m.index, end, text: followedBySlash ? "" : "/" });
    }
  }
  edits.sort((a, b) => a.start - b.start);
  // Drop any overlaps (cannot happen with distinct hosts, but stay safe).
  const out = [];
  for (const e of edits) if (!out.length || e.start >= out[out.length - 1].end) out.push(e);
  return out;
}

export function applyEdits(text, edits) {
  let out = "";
  let pos = 0;
  for (const e of edits) {
    out += text.slice(pos, e.start) + e.text;
    pos = e.end;
  }
  return out + text.slice(pos);
}

/** Plain textual rewrite of every rule, in any escaping. */
export function rewriteLinks(text, opts) {
  return applyEdits(text, findLinkEdits(text, opts));
}

// Flight (RSC) rows whose payload is length-prefixed: `<id>:<tag><hexlen>,<bytes>`.
const LENGTH_PREFIXED_TAGS = new Set("TAOoUSsLlGgMmV".split(""));

/**
 * Rewrite links inside a React Flight (RSC) stream while keeping it parseable.
 * Text rows (`id:T<hexlen>,...`) carry a byte length, so when a link inside one changes
 * the length header is recomputed. Works on a latin1 "byte string" (one char per byte),
 * so offsets are byte offsets.
 *
 * @param {string} bytes latin1-decoded flight stream
 * @param {object} [opts] same as findLinkEdits
 * @param {number[]} [boundaries] byte offsets to remap (chunk boundaries); mutated result returned
 * @returns {{ text: string, boundaries: number[] }}
 */
export function rewriteFlightBytes(bytes, opts, boundaries = []) {
  const textRows = []; // { lenStart, lenEnd, start, end }
  let i = 0;
  while (i < bytes.length) {
    const colon = bytes.indexOf(":", i);
    if (colon === -1) break;
    const id = bytes.slice(i, colon);
    const header = /^([A-Za-z])([0-9a-f]+),/.exec(bytes.slice(colon + 1, colon + 24));
    if (/^[0-9a-f]*$/.test(id) && header && LENGTH_PREFIXED_TAGS.has(header[1])) {
      const start = colon + 1 + header[0].length;
      const end = start + parseInt(header[2], 16);
      if (header[1] === "T") {
        textRows.push({ lenStart: colon + 2, lenEnd: colon + 2 + header[2].length, start, end });
      }
      i = end;
      continue;
    }
    const nl = bytes.indexOf("\n", colon);
    i = nl === -1 ? bytes.length : nl + 1;
  }

  const linkEdits = findLinkEdits(bytes, opts);
  const edits = [];
  for (const row of textRows) {
    let delta = 0;
    for (const e of linkEdits) {
      if (e.start >= row.start && e.end <= row.end) delta += e.text.length - (e.end - e.start);
    }
    if (delta !== 0) {
      const oldLen = parseInt(bytes.slice(row.lenStart, row.lenEnd), 16);
      edits.push({ start: row.lenStart, end: row.lenEnd, text: (oldLen + delta).toString(16) });
    }
  }
  // Skip link edits that straddle a text-row boundary (would corrupt the stream).
  for (const e of linkEdits) {
    const straddles = textRows.some(
      (r) => (e.start < r.start && e.end > r.start) || (e.start < r.end && e.end > r.end),
    );
    if (!straddles) edits.push(e);
  }
  edits.sort((a, b) => a.start - b.start);

  const mapped = boundaries.map((b) => {
    let shift = 0;
    for (const e of edits) {
      if (e.end <= b) shift += e.text.length - (e.end - e.start);
      else if (e.start < b)
        return e.start + shift + e.text.length; // inside an edit: move to its end
      else break;
    }
    return b + shift;
  });
  return { text: applyEdits(bytes, edits), boundaries: mapped };
}

/** Rewrite a text/x-component (RSC) response body. */
export function rewriteRscBody(buf, opts) {
  const { text } = rewriteFlightBytes(Buffer.from(buf).toString("latin1"), opts);
  return Buffer.from(text, "latin1");
}

// Matches Next's inline flight chunks: self.__next_f.push([1,"<js string>"])
const NEXT_F_PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\[\s\S])*")\]\)/g;

// Same escaping Next applies to inline flight strings (htmlEscapeJsonString).
function htmlEscapeJsonString(s) {
  return s.replace(
    /[&<>\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/**
 * Rewrite a legacy text/html body. Inline RSC flight chunks are decoded, rewritten as one
 * stream (so text-row byte lengths stay correct across chunks) and re-encoded; everything
 * else gets the plain textual rewrite.
 */
export function rewriteHtml(html, opts) {
  const pushes = [...html.matchAll(NEXT_F_PUSH)];
  if (pushes.length && !/self\.__next_f\.push\(\[3,/.test(html)) {
    try {
      const chunks = pushes.map((m) => Buffer.from(JSON.parse(m[1]), "utf8"));
      const bounds = [];
      let total = 0;
      for (const c of chunks) bounds.push((total += c.length));
      const all = Buffer.concat(chunks).toString("latin1");
      const res = rewriteFlightBytes(all, opts, bounds.slice(0, -1));
      const newBytes = Buffer.from(res.text, "latin1");
      const cuts = [0, ...res.boundaries, newBytes.length];
      let out = "";
      let pos = 0;
      pushes.forEach((m, idx) => {
        const piece = newBytes.subarray(cuts[idx], cuts[idx + 1]).toString("utf8");
        const literal = htmlEscapeJsonString(JSON.stringify(piece));
        const litStart = m.index + m[0].indexOf("[1,") + 3;
        out += html.slice(pos, litStart) + literal;
        pos = litStart + m[1].length;
      });
      html = out + html.slice(pos);
    } catch {
      // Fall through to the plain rewrite below.
    }
  }
  return rewriteLinks(html, opts);
}

/**
 * Rewrite an upstream `Location` header: absolute URLs on an upstream origin become
 * relative; Aspenware URLs map to /shop like links do.
 *
 * @param {string} location
 * @param {string[]} upstreamOrigins e.g. ["http://localhost:3000", "http://localhost:3100"]
 */
export function rewriteLocation(location, upstreamOrigins = []) {
  if (!location) return location;
  for (const origin of upstreamOrigins) {
    const host = new URL(origin).host;
    const m = new RegExp(String.raw`^https?://${escapeRegExp(host)}(?=$|[/?#])`, "i").exec(
      location,
    );
    if (m) return location.slice(m[0].length) || "/";
  }
  return rewriteLinks(location, { legacyHosts: [] });
}
