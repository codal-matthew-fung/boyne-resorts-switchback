import { SiteLink } from "@/components/SiteLink";
import { Text } from "@/components/Text";
import type { SiteChrome } from "@/lib/sanity/site-chrome";

export type SiteFooterProps = {
  chrome: Pick<SiteChrome, "footerGroups" | "legalLinks" | "copyright">;
};

const LINK =
  "font-link text-link-sm text-inverse-link-default underline-offset-4 hover:text-inverse-link-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-inverse-focus";

/** The shared site footer, built from the brochure site's Sanity footer. */
export function SiteFooter({ chrome }: SiteFooterProps) {
  return (
    <footer className="flex w-full flex-col gap-component-2xl bg-inverse-surface-main px-component-xl py-component-3xl text-inverse-primary">
      <nav
        aria-label="Footer"
        className="grid grid-cols-1 gap-component-2xl sm:grid-cols-2 lg:grid-cols-4"
      >
        {chrome.footerGroups.map((group) => (
          <div key={group.title} className="flex flex-col gap-component-md">
            <Text variant="eyebrow-md" as="h2" className="text-inverse-eyebrow">
              {group.title}
            </Text>
            <ul className="flex flex-col gap-component-sm">
              {group.links.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <SiteLink href={link.href} external={link.external} className={LINK}>
                    {link.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex flex-col gap-component-md border-t border-border-inverse-subtle pt-component-lg sm:flex-row sm:items-center sm:justify-between">
        <Text variant="body-sm" className="text-inverse-subtle">
          {`© ${chrome.copyright}`}
        </Text>
        {chrome.legalLinks.length > 0 && (
          <ul aria-label="Legal" className="flex flex-wrap gap-component-lg">
            {chrome.legalLinks.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <SiteLink href={link.href} external={link.external} className={LINK}>
                  {link.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
