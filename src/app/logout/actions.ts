"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_TOKEN_COOKIE, TENANT_ID_COOKIE } from "@/lib/session";

/** Clears the login cookies and returns to the homepage. */
export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(TENANT_ID_COOKIE);
  redirect("/");
}

// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// "use server";
//
// import { headers } from "next/headers";
// import { redirect } from "next/navigation";
// import { signOut } from "@/auth";
//
// /** Clears the Auth.js session, then ends the Auth0 session too and returns to the homepage. */
// export async function logoutAction(): Promise<void> {
//   await signOut({ redirect: false });
//
//   const issuer = process.env.NEXT_PUBLIC_AUTH_AUTH0_ISSUER?.replace(/\/$/, "");
//   const clientId = process.env.NEXT_PUBLIC_AUTH_AUTH0_ID;
//   if (!issuer || !clientId) {
//     redirect("/");
//   }
//
//   const requestHeaders = await headers();
//   const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
//   const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
//   const returnTo = process.env.AUTH_URL ?? `${protocol}://${host}`;
//   redirect(`${issuer}/v2/logout?${new URLSearchParams({ client_id: clientId, returnTo })}`);
// }
