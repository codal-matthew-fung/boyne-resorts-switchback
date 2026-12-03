"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { postSignInNavigation } from "@/lib/poc/callback-url";
import { POC_USER, SESSION_COOKIE, encodeSessionCookie } from "@/lib/poc/session";

export type SignInState = { fullPageUrl: string | null };

/**
 * Stands in for Auth0 Universal Login: sets the `poc_session` cookie for the fixed POC user and
 * returns to `callbackUrl`. Only same-site relative paths are followed.
 *
 * `/shop` and `/account` targets redirect from the action as usual. Any other target is a
 * brochure page: a redirect from the action would be rendered by this app, so the URL is returned
 * and the form makes the browser load it as a full page instead.
 */
export async function signInAction(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const next = postSignInNavigation(formData.get("callbackUrl"));

  (await cookies()).set(SESSION_COOKIE, encodeSessionCookie(POC_USER), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  if (next.kind === "redirect") {
    redirect(next.url);
  }
  return { fullPageUrl: next.url };
}
