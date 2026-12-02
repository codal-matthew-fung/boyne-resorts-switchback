"use client";

import { logoutAction } from "@/app/logout/actions";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";

// Client component because Button's link variant attaches an onClick handler, which Next.js
// rejects when it is rendered from a Server Component.
// Scaffolded from the Figma Bookings frame (node 14839:10607). Logged out, the utility bar
// shows a Log in button. Logged in, it shows My account and Log out, in place of the greeting
// and points balance in the frame. Logo and icons are text placeholders until the brand
// assets are wired in.
const NAV_LINKS = [
  "Tickets, Lessons & Rentals",
  "Things to Do",
  "Plan & Discover",
  "Groups & Events",
];

export type HeaderProps = {
  loggedIn: boolean;
};

export function Header({ loggedIn }: HeaderProps) {
  return (
    <header className="flex w-full flex-col" data-testid="site-header" data-logged-in={loggedIn}>
      <div className="flex items-center justify-between gap-component-xl bg-inverse-surface-main px-component-xl py-component-md">
        <div className="flex items-center gap-component-xl">
          <Text variant="badge-md" as="span" className="text-inverse-primary">
            (865) 436 4307
          </Text>
          <Text variant="badge-md" as="span" className="text-inverse-primary">
            44°F
          </Text>
        </div>
        <div className="flex items-center gap-component-xl">
          {loggedIn ? (
            <>
              <Button href="/account" variant="outline" color="primary" inverse size="sm" data-testid="header-account">
                My account
              </Button>
              <form action={logoutAction}>
                <Button type="submit" variant="outline" color="primary" inverse size="sm" data-testid="header-logout">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <Button href="/login" variant="outline" color="primary" inverse size="sm" data-testid="header-login">
              Log in
            </Button>
          )}
          <Text variant="navigation-sm" as="span" className="text-inverse-primary">
            Cart (0)
          </Text>
        </div>
      </div>
      <div className="flex items-center justify-between gap-component-xl border-b border-border-subtle px-component-xl py-component-xl">
        <Text variant="heading-h6" as="span">
          GATLINBURG SKYPARK
        </Text>
        <nav className="flex items-center gap-component-xl">
          {NAV_LINKS.map((label) => (
            <Text key={label} variant="navigation-md" as="span">
              {label}
            </Text>
          ))}
        </nav>
      </div>
    </header>
  );
}
