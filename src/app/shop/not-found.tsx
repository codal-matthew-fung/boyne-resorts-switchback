import { SiteLink } from "@/components/SiteLink";
import { LinkButton } from "@/components/LinkButton";
import { Text } from "@/components/Text";

export default function ShopNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-component-lg px-component-xl py-component-4xl">
      <Text variant="eyebrow-md" className="text-eyebrow">
        Shop
      </Text>
      <Text variant="heading-h1">We could not find that product</Text>
      <Text variant="body-lg">
        It may have sold out, moved or never existed. Browse the shop for current tickets and
        passes.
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
