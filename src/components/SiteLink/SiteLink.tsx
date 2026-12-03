import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { isAppPath } from "@/lib/sanity/links";

export type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  /** Leaves the shared domain. Adds a safe `rel`. */
  external?: boolean;
  children: ReactNode;
};

/**
 * A link that works across the shared domain. Paths owned by this app (`/shop`, `/account`) use
 * Next.js client navigation. Every other path belongs to the brochure site behind the same proxy,
 * so it is a plain anchor that loads the page from there.
 */
export function SiteLink({ href, external = false, rel, children, ...rest }: SiteLinkProps) {
  if (!external && isAppPath(href)) {
    return (
      <Link href={href} rel={rel} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} rel={external ? (rel ?? "noopener noreferrer") : rel} {...rest}>
      {children}
    </a>
  );
}
