import { cacheLife } from "next/cache";
import {
  FALLBACK_SITE_CHROME,
  SITE_CHROME_QUERY,
  mapSiteChrome,
  type SiteChrome,
} from "./site-chrome";

// The public Gatlinburg dataset. Read through the API CDN with no token, as the brochure site does
// for published content.
const SANITY_PROJECT_ID = "k8yfdmw9";
const SANITY_DATASET = "gatlinburg";
const SANITY_API_VERSION = "v2024-01-01";
const TIMEOUT_MS = 4000;

export function siteChromeQueryUrl(): string {
  const url = new URL(
    `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}`,
  );
  url.searchParams.set("query", SITE_CHROME_QUERY);
  return url.toString();
}

/**
 * The header and footer content, cached for about five minutes so it can be part of the static
 * shell. If Sanity cannot be reached the minimal fallback is returned and cached only briefly,
 * so the real navigation comes back soon after Sanity recovers.
 */
export async function getSiteChrome(): Promise<SiteChrome> {
  "use cache";

  try {
    const response = await fetch(siteChromeQueryUrl(), {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`Sanity responded ${response.status}`);
    }
    const body: unknown = await response.json();
    const result =
      typeof body === "object" && body !== null && "result" in body ? body.result : null;
    cacheLife({ stale: 60, revalidate: 300, expire: 86_400 });
    return mapSiteChrome(result);
  } catch (error) {
    console.warn("[site-chrome] Sanity unavailable, using the fallback header and footer", error);
    // "minutes" rather than "seconds": a very short lifetime would turn the shell dynamic.
    cacheLife("minutes");
    return FALLBACK_SITE_CHROME;
  }
}
