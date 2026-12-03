/**
 * The POC session. In production Auth.js on the brochure site owns the session and this app
 * asks `/api/auth/session` on the same domain. Locally the proxy answers that endpoint from the
 * `poc_session` cookie. These helpers are pure; `current-user.ts` wires them to the request.
 */

export const SESSION_COOKIE = "poc_session";
export const DEFAULT_SESSION_ORIGIN = "http://localhost:8080";
const TIMEOUT_MS = 3000;

export type SessionUser = { name: string; email: string };

/** The fixed POC user. Stands in for the profile Auth0 would return. */
export const POC_USER: SessionUser = { name: "Jordan Rivers", email: "jordan.rivers@example.com" };

export function sessionOrigin(env: Record<string, string | undefined> = process.env): string {
  return (env.POC_SESSION_ORIGIN ?? DEFAULT_SESSION_ORIGIN).replace(/\/+$/, "");
}

/** base64url(JSON) value for the `poc_session` cookie, as the contract specifies. */
export function encodeSessionCookie(user: SessionUser): string {
  return Buffer.from(JSON.stringify({ name: user.name, email: user.email }), "utf8").toString(
    "base64url",
  );
}

/** Reads an Auth.js style session body. `{}` (or anything without a user) means signed out. */
export function parseSessionBody(body: unknown): SessionUser | null {
  if (typeof body !== "object" || body === null || !("user" in body)) {
    return null;
  }
  const user = body.user;
  if (typeof user !== "object" || user === null) {
    return null;
  }
  const name = "name" in user && typeof user.name === "string" ? user.name.trim() : "";
  const email = "email" in user && typeof user.email === "string" ? user.email.trim() : "";
  if (!name && !email) {
    return null;
  }
  return { name: name || email, email };
}

/**
 * Calls `<origin>/api/auth/session`, forwarding the visitor's cookies. Any failure (proxy down,
 * timeout, bad JSON, non-200) is treated as signed out, so pages still render.
 */
export async function fetchSessionUser(
  cookieHeader: string | null,
  options: { origin?: string; fetchImpl?: typeof fetch } = {},
): Promise<SessionUser | null> {
  if (!cookieHeader) {
    return null;
  }
  const origin = options.origin ?? sessionOrigin();
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(`${origin}/api/auth/session`, {
      headers: { cookie: cookieHeader, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      return null;
    }
    return parseSessionBody(await response.json());
  } catch {
    return null;
  }
}
