"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_TOKEN_COOKIE, TENANT_ID_COOKIE } from "@/lib/session";

export type LoginState = { error: string | null };

const APIS_BASE_URL = process.env.NEXT_APIS_BASE_URL ?? "http://127.0.0.1:3000";
const RESORT = "gatlinburg";
const UNAVAILABLE = "Log in is temporarily unavailable. Try again shortly.";

type LoginResponse = {
  accessToken: string;
  tenantId: string | null;
};

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  let session: LoginResponse;
  try {
    const response = await fetch(`${APIS_BASE_URL}/v1/${RESORT}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
    if (response.status === 401) {
      return { error: "Email or password is incorrect." };
    }
    if (!response.ok) {
      return { error: UNAVAILABLE };
    }
    session = (await response.json()) as LoginResponse;
  } catch {
    return { error: UNAVAILABLE };
  }

  // Kept server-side in httpOnly cookies so browser scripts cannot read them.
  const store = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  store.set(ACCESS_TOKEN_COOKIE, session.accessToken, cookieOptions);
  if (session.tenantId) {
    store.set(TENANT_ID_COOKIE, session.tenantId, cookieOptions);
  } else {
    // Clears a value left over from an earlier login, so it cannot apply to this user.
    store.delete(TENANT_ID_COOKIE);
  }

  // redirect() throws to end the request, so it must stay outside the try block above.
  redirect("/account");
}
