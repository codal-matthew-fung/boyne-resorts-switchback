import Link from "next/link";

export type CartLinkProps = {
  /** Items in the cart. Null while the count is loading. */
  count: number | null;
};

/**
 * The header cart icon, matching the brochure site's. The badge is visual only; the count is in
 * the link's accessible name.
 */
export function CartLink({ count }: CartLinkProps) {
  const label = count === null ? "Cart" : `Cart, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <Link
      href="/shop/cart"
      aria-label={label}
      className="relative flex h-full items-center px-2.5 text-primary hover:text-button-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus xl:px-5"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-[22px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 3h2.2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h9.6a1.5 1.5 0 0 0 1.5-1.1L21 7H5.4" />
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="17.5" cy="20" r="1.4" />
      </svg>
      {count !== null && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 right-0.5 -mt-5 inline-flex min-w-[18px] items-center justify-center rounded-pill bg-button-primary px-1 font-badge text-badge-xs leading-[18px] text-inverse-primary xl:right-2.5"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
