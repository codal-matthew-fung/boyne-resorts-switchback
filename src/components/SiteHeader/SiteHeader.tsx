import Image from "next/image";
import type { ReactNode } from "react";
import { SiteLink } from "@/components/SiteLink";
import type { SiteChrome } from "@/lib/sanity/site-chrome";
import { HeaderNav } from "./HeaderNav";

export type SiteHeaderProps = {
  chrome: Pick<SiteChrome, "siteName" | "logo" | "navGroups">;
  /** The account control (avatar and menu). Streams in per request. */
  account?: ReactNode;
  /** The cart icon with its count. Streams in per request. */
  cart?: ReactNode;
};

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus";

/**
 * The shared site header. It mirrors the brochure site's header (one white bar, logo and Sanity
 * menus on the left, icon controls on the right) so moving between the two apps is seamless.
 * The logo goes to the brochure homepage.
 */
export function SiteHeader({ chrome, account, cart }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-default-surface-track bg-default-surface-main">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-2 focus:z-50 focus:bg-default-surface-main focus:p-component-md focus:text-primary"
      >
        Skip to main content
      </a>
      <div className="flex h-16 items-center pl-5 pr-5 xl:h-20 xl:pl-10">
        {/* The homepage belongs to the brochure site, so this is a full page load. */}
        <SiteLink href="/" className={`flex h-full shrink-0 items-center ${FOCUS}`}>
          {chrome.logo ? (
            <Image
              src={chrome.logo.url}
              alt={chrome.logo.alt || chrome.siteName}
              width={chrome.logo.width}
              height={chrome.logo.height}
              // Served straight from the Sanity CDN, so no /_next/image request bypasses the
              // asset prefix.
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="h-10 w-20 object-contain object-left xl:h-[60px] xl:w-40"
            />
          ) : (
            <span className="font-heading text-heading-h6 font-bold text-primary">
              {chrome.siteName}
            </span>
          )}
        </SiteLink>
        <HeaderNav
          groups={chrome.navGroups}
          actions={
            <>
              {cart}
              {account}
            </>
          }
        />
      </div>
    </header>
  );
}
