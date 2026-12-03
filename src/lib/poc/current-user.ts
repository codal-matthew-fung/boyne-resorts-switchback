import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { signInHref } from "./callback-url";
import { fetchSessionUser, type SessionUser } from "./session";

/**
 * The signed-in visitor for this request, or null. Asks the session endpoint on the shared
 * domain with the incoming cookies, once per request. Reads the request, so render callers
 * inside Suspense.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieHeader = (await headers()).get("cookie");
  return fetchSessionUser(cookieHeader);
});

/** The signed-in visitor, or a redirect to sign-in that returns to `returnTo`. */
export async function getCurrentUserOrRedirect(returnTo: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(signInHref(returnTo));
  }
  return user;
}
