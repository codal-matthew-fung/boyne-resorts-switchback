import { SiteLink } from "@/components/SiteLink";
import { LinkButton } from "@/components/LinkButton";
import { Text } from "@/components/Text";

export default function AccountNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-component-lg px-component-xl py-component-4xl">
      <Text variant="eyebrow-md" className="text-eyebrow">
        My Account
      </Text>
      <Text variant="heading-h1">We could not find that page</Text>
      <Text variant="body-lg">The account page you asked for does not exist.</Text>
      <div className="flex flex-wrap gap-component-md">
        <LinkButton href="/account">Go to My Account</LinkButton>
        <LinkButton href="/shop" variant="outline">
          Browse the shop
        </LinkButton>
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
