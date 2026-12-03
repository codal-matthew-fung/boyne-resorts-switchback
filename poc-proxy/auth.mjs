// Auth.js (Auth0) stand-in. Pure functions: request description in, response description out.
// Production: the brochure site's Auth.js answers these endpoints. Locally Auth0 is not
// configured, so the proxy answers them and never forwards them to the legacy app.

export const SESSION_COOKIE = "poc_session";
const SIGN_IN_PAGE = "/account/sign-in";
const DAY_MS = 24 * 60 * 60 * 1000;

const PROVIDERS = {
  auth0: {
    id: "auth0",
    name: "Auth0",
    type: "oidc",
    signinUrl: "/api/auth/signin/auth0",
    callbackUrl: "/api/auth/callback/auth0",
  },
};

export function parseCookies(header = "") {
  const out = {};
  for (const part of String(header).split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    if (!name || name in out) continue;
    out[name] = part.slice(eq + 1).trim();
  }
  return out;
}

/** Encode a session cookie value (base64url JSON). Used by tests and docs. */
export function encodeSession(user) {
  return Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
}

/** Decode `poc_session`; returns `{ name, email }` or null when missing/invalid. */
export function decodeSession(value) {
  if (!value) return null;
  try {
    let v = value;
    try {
      v = decodeURIComponent(v);
    } catch {
      // keep raw
    }
    const data = JSON.parse(Buffer.from(v.replace(/^"|"$/g, ""), "base64url").toString("utf8"));
    if (data && typeof data.name === "string" && typeof data.email === "string") {
      return { name: data.name, email: data.email };
    }
  } catch {
    // invalid cookie
  }
  return null;
}

/** Parse a POST body sent as form-urlencoded or JSON. */
export function parseBody(body = "", contentType = "") {
  if (!body) return {};
  if (/json/i.test(contentType)) {
    try {
      const v = JSON.parse(body);
      return v && typeof v === "object" ? v : {};
    } catch {
      return {};
    }
  }
  return Object.fromEntries(new URLSearchParams(body));
}

/**
 * Reduce a callback URL to a same-site relative path. Absolute URLs are accepted only when
 * they point at the requesting host. Anything else becomes "/".
 */
export function safeCallback(url, host) {
  if (!url || typeof url !== "string") return null;
  if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return url;
  try {
    const u = new URL(url);
    if ((u.protocol === "http:" || u.protocol === "https:") && host && u.host === host) {
      return u.pathname + u.search + u.hash;
    }
  } catch {
    // not a URL
  }
  return "/";
}

function json(status, data, extraHeaders = {}) {
  return {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
    body: JSON.stringify(data),
  };
}

function redirect(location, extraHeaders = {}) {
  return {
    status: 302,
    headers: { location, "cache-control": "no-store", ...extraHeaders },
    body: "",
  };
}

/**
 * Answer an Auth.js endpoint.
 * @param {object} req
 * @param {string} req.method
 * @param {string} req.url raw request target (path + query)
 * @param {Record<string,string|undefined>} req.headers lower-cased headers
 * @param {string} [req.body] raw request body (POST)
 * @param {Date} [req.now]
 * @returns {{ status: number, headers: Record<string,string|string[]>, body: string }}
 */
export function authResponse({
  method = "GET",
  url = "/",
  headers = {},
  body = "",
  now = new Date(),
}) {
  const u = new URL(url, "http://proxy.invalid");
  const path = u.pathname.replace(/\/+$/, "") || "/";
  const host = headers["x-forwarded-host"] || headers.host;
  const form = method === "POST" ? parseBody(body, headers["content-type"]) : {};
  const wantsJson =
    headers["x-auth-return-redirect"] === "1" || form.json === "true" || form.json === true;

  const callbackFrom = () => {
    const explicit = u.searchParams.get("callbackUrl") || form.callbackUrl;
    if (explicit) return safeCallback(String(explicit), host);
    if (headers.referer) {
      const fromReferer = safeCallback(headers.referer, host);
      if (fromReferer) return fromReferer;
    }
    return "/";
  };

  if (path === "/api/auth/session") {
    const user = decodeSession(parseCookies(headers.cookie)[SESSION_COOKIE]);
    if (!user) return json(200, {});
    return json(200, { user, expires: new Date(now.getTime() + DAY_MS).toISOString() });
  }
  if (path === "/api/auth/csrf") return json(200, { csrfToken: "poc" });
  if (path === "/api/auth/providers") return json(200, PROVIDERS);
  if (path === "/api/auth/_log") return json(200, {});

  if (
    path === "/api/auth/signin" ||
    path.startsWith("/api/auth/signin/") ||
    path === "/auth/login"
  ) {
    const target = `${SIGN_IN_PAGE}?callbackUrl=${encodeURIComponent(callbackFrom())}`;
    if (method === "POST" && wantsJson) return json(200, { url: target });
    return redirect(target);
  }

  if (path === "/api/auth/signout") {
    const clear = {
      "set-cookie": [`${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`],
    };
    const target = callbackFrom();
    if (wantsJson) return json(200, { url: target }, clear);
    return redirect(target, clear);
  }

  return json(404, { error: "Not handled by the POC Auth.js stand-in", path });
}
