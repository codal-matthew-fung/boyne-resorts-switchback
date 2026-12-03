import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ACCESS_TOKEN_COOKIE = "access_token";
export const TENANT_ID_COOKIE = "tenant_id";

export type Session = {
  accessToken: string;
  /** Null when the login did not return a tenant. Tenant-scoped calls cannot run without one. */
  tenantId: string | null;
};

/** Returns the logged-in session, or sends the caller to log in. Use in server components and actions. */
export async function getSessionOrRedirect(): Promise<Session> {
  const store = await cookies();
  const accessToken = store.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) {
    redirect("/login");
  }
  return {
    accessToken,
    tenantId: store.get(TENANT_ID_COOKIE)?.value ?? null,
  };
}

/** Returns just the access token, or sends the caller to log in. */
export async function getAccessTokenOrRedirect(): Promise<string> {
  return (await getSessionOrRedirect()).accessToken;
}

/** True when a login cookie is present. Does not redirect, so it is safe in the root layout. */
export async function isLoggedIn(): Promise<boolean> {
  return Boolean((await cookies()).get(ACCESS_TOKEN_COOKIE)?.value);
}

// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// import { headers } from "next/headers";
// import { redirect } from "next/navigation";
// import { getToken } from "next-auth/jwt";
// import { auth } from "@/auth";
//
// export type Session = {
//   /** Auth0 access token. Send it to the API as a Bearer token. Never pass it to a client component. */
//   accessToken: string;
//   boyneContactId?: string;
//   providerId?: string;
// };
//
// /** Returns the logged-in session, or sends the caller to log in. Use in server components and actions. */
// export async function getSessionOrRedirect(returnTo = "/account"): Promise<Session> {
//   // Read request data first, so Next.js treats everything after it as request time work.
//   const requestHeaders = await headers();
//   const session = await auth();
//   // Auth.js uses the __Secure- cookie name on https only, so check which one the request carries.
//   const secureCookie = (requestHeaders.get("cookie") ?? "").includes(
//     "__Secure-authjs.session-token",
//   );
//   const token = await getToken({
//     req: { headers: requestHeaders },
//     secret: process.env.AUTH_SECRET,
//     secureCookie,
//   });
//   if (!session || !token?.accessToken) {
//     redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
//   }
//   return {
//     accessToken: token.accessToken,
//     boyneContactId: session.user.boyneContactId,
//     providerId: session.user.providerId,
//   };
// }
//
// /** Returns just the access token, or sends the caller to log in. */
// export async function getAccessTokenOrRedirect(returnTo?: string): Promise<string> {
//   return (await getSessionOrRedirect(returnTo)).accessToken;
// }
//
// /** True when a session exists. Does not redirect, so it is safe in the root layout. */
// export async function isLoggedIn(): Promise<boolean> {
//   await headers();
//   return Boolean(await auth());
// }
