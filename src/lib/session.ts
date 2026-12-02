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
