// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// import { signIn } from "@/auth";
//
// /** Sends the visitor to Auth0 Universal Login, then back to `?redirect=` (a path on this site). */
// export async function GET(request: Request) {
//   const requested = new URL(request.url).searchParams.get("redirect") ?? "/";
//   // Only same-site paths are allowed, so the login link cannot be used as an open redirect.
//   const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
//   return signIn("auth0", { redirectTo });
// }

export {};
