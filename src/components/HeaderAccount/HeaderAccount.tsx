"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { firstName } from "@/lib/poc/account";
import { signInHref, signOutHref } from "@/lib/poc/callback-url";
import type { SessionUser } from "@/lib/poc/session";

export type HeaderAccountProps = {
  user: Pick<SessionUser, "name" | "email"> | null;
};

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus";
const CTA = `inline-flex items-center justify-center gap-2 border-2 border-button-primary bg-button-primary px-6 py-3 font-button text-button-lg text-inverse-primary outline-offset-2 hover:opacity-90 ${FOCUS}`;
const SECONDARY = `inline-flex items-center justify-center border-2 border-button-primary px-6 py-3 font-button text-button-lg text-button-primary hover:bg-default-surface-subtle ${FOCUS}`;

/**
 * The account control, matching the brochure site's: an orange avatar (with the visitor's
 * initial once signed in) that opens a panel with Sign in, or My Account and Sign out.
 * Client component to manage the panel and to read the current URL, so sign-in and sign-out
 * return the visitor to the page they were on. Render inside Suspense.
 */
export function HeaderAccount({ user }: HeaderAccountProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  // On the sign-in page itself, keep its own return path instead of pointing back at sign-in.
  const returnTo =
    pathname === "/account/sign-in"
      ? (searchParams.get("callbackUrl") ?? "/")
      : search
        ? `${pathname}?${search}`
        : pathname;

  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Element) || !event.target.closest("[data-account-menu]")) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const initial = user ? firstName(user.name).charAt(0).toUpperCase() : "";

  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        data-account-menu
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={user ? `Account menu for ${user.name}` : "Account menu"}
        onClick={() => setOpen(!open)}
        className={`relative flex h-full items-center px-2.5 xl:px-5 ${FOCUS}`}
      >
        <span
          aria-hidden="true"
          className="flex size-[30px] items-center justify-center rounded-full bg-button-primary font-heading text-body-sm font-bold text-inverse-primary"
        >
          {initial}
        </span>
        {open && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 hidden h-2.5 bg-button-primary xl:block"
          />
        )}
      </button>

      {open && (
        <div
          id={panelId}
          data-account-menu
          role="region"
          aria-label="Account"
          className="absolute inset-x-0 top-full border-b border-default-surface-track bg-default-surface-main shadow-md"
        >
          <div className="relative px-5 pb-12 pt-16 xl:px-10">
            <button
              type="button"
              aria-label="Close account menu"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              className={`absolute right-5 top-5 text-primary hover:text-button-primary xl:right-10 ${FOCUS}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <div className="mx-auto flex max-w-[450px] flex-col gap-8">
              {user ? (
                <>
                  <div className="flex flex-col gap-1">
                    <p className="font-heading text-heading-h5 font-bold text-primary">{`Hi, ${firstName(user.name)}`}</p>
                    {user.email && (
                      <p className="font-body text-body-lg text-primary">{user.email}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-4">
                    <Link href="/account" className={CTA} onClick={() => setOpen(false)}>
                      My Account
                    </Link>
                    {/* Auth.js (the proxy, locally) owns this endpoint, so it is a full page request. */}
                    <a href={signOutHref(returnTo)} className={SECONDARY}>
                      Sign out
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-body text-body-lg text-primary">
                    Sign in to manage your profile, order history, email preferences, and more.
                  </p>
                  <Link href={signInHref(returnTo)} className={CTA} onClick={() => setOpen(false)}>
                    Sign in
                    <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
