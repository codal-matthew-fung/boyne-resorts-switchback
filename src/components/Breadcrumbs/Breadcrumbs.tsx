import { SiteLink } from "@/components/SiteLink";

export type BreadcrumbItem = {
  label: string;
  /** Omit for the current page. */
  href?: string;
};

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

/** Breadcrumb trail. The last item is the current page and is not a link. */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-component-xs font-heading text-link-sm text-subtle">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li
              key={`${item.label}-${item.href ?? "current"}`}
              className="flex items-center gap-component-xs"
            >
              {item.href && !isCurrent ? (
                <SiteLink
                  href={item.href}
                  className="text-link-default underline underline-offset-4 hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                >
                  {item.label}
                </SiteLink>
              ) : (
                <span aria-current="page" className="text-primary">
                  {item.label}
                </span>
              )}
              {!isCurrent && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
