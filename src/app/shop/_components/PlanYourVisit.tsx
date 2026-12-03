import { SiteLink } from "@/components/SiteLink";
import { Text } from "@/components/Text";

const BROCHURE_LINKS = [
  { label: "Tickets", href: "/tickets" },
  { label: "SkyLift", href: "/skylift" },
  { label: "Hours of Operation", href: "/hours-of-operation" },
  { label: "Parking", href: "/parking" },
];

/** Links back into the brochure site, served from the same domain by the proxy. */
export function PlanYourVisit() {
  return (
    <aside
      aria-labelledby="plan-your-visit"
      className="flex h-fit flex-col gap-component-md border border-border-subtle bg-default-surface-subtle p-component-lg"
    >
      <Text variant="heading-h5" as="h2" id="plan-your-visit">
        Plan your visit
      </Text>
      <ul className="flex flex-col gap-component-sm">
        {BROCHURE_LINKS.map((link) => (
          <li key={link.href}>
            <SiteLink
              href={link.href}
              className="font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
            >
              {link.label}
            </SiteLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
