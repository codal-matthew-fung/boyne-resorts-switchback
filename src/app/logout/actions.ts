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
