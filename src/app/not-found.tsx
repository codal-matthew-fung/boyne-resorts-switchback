import { SiteLink } from "@/components/SiteLink";
import { LinkButton } from "@/components/LinkButton";
import { Text } from "@/components/Text";

/** Unmatched URLs, including anything under /shop/... and /account/... that has no route. */
export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-component-lg px-component-xl py-component-4xl">
      <Text variant="eyebrow-md" className="text-eyebrow">
        Page not found
      </Text>
      <Text variant="heading-h1">We could not find that page</Text>
      <Text variant="body-lg">
        The link may be out of date. Try the homepage or browse the shop.
      </Text>
      <div className="flex flex-wrap gap-component-md">
        <LinkButton href="/shop">Browse the shop</LinkButton>
        {/* The homepage is the brochure site, so a plain link loads it in full. */}
        <SiteLink
          href="/"
          className="inline-flex h-component-3xl items-center font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover"
        >
          Go to the homepage
        </SiteLink>
      </div>
    </div>
  );
}
