import { isAppPath } from "@/lib/sanity/links";

/**
 * Returns a same-site relative path to send the visitor back to after sign-in, or `fallback`.
 * Absolute URLs, protocol-relative URLs (`//evil.example`), backslash tricks and anything with
 * control characters are rejected, so the value cannot be used as an open redirect.
 */
export function safeCallbackUrl(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") {
    return fallback;
  }
  const candidate = value.trim();
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.startsWith("/\\") ||
    /[\u0000-\u001f\u007f\\]/.test(candidate)
  ) {
    return fallback;
  }

  const base = "http://same-site.invalid";
  try {
    const url = new URL(candidate, base);
    if (url.origin !== base) {
      return fallback;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export type PostSignInNavigation =
  /** A page in this app: a normal server redirect from the action is fine. */
  | { kind: "redirect"; url: string }
  /**
   * A brochure page. A server-action redirect would be resolved inside this app (rendering its
   * own `/`, for example), so the browser must load the URL itself through the proxy.
   */
  | { kind: "full-page"; url: string };

/** Decides how to leave the sign-in page for `callbackUrl` (made safe first). */
export function postSignInNavigation(callbackUrl: unknown): PostSignInNavigation {
  const url = safeCallbackUrl(callbackUrl);
  return isAppPath(url) ? { kind: "redirect", url } : { kind: "full-page", url };
}

/** Builds the sign-in link that returns the visitor to `returnTo`. */
export function signInHref(returnTo: string): string {
  return `/account/sign-in?callbackUrl=${encodeURIComponent(safeCallbackUrl(returnTo))}`;
}

/** Builds the sign-out link. The proxy (or Auth.js in production) handles this endpoint. */
export function signOutHref(returnTo: string): string {
  return `/api/auth/signout?callbackUrl=${encodeURIComponent(safeCallbackUrl(returnTo))}`;
}
