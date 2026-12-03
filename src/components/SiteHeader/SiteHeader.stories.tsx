import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CartLink } from "@/components/CartLink/CartLink";
import { HeaderAccount } from "@/components/HeaderAccount/HeaderAccount";
import { SiteHeader } from "@/components/SiteHeader/SiteHeader";
import { FALLBACK_SITE_CHROME, type SiteChrome } from "@/lib/sanity/site-chrome";

// A trimmed copy of the real Gatlinburg navigation, so the story does not need Sanity.
const SAMPLE_CHROME: SiteChrome = {
  ...FALLBACK_SITE_CHROME,
  isFallback: false,
  logo: {
    url: "https://cdn.sanity.io/images/k8yfdmw9/gatlinburg/371a00349a3c7dff1e2fa00abcf00e461cba6ea9-223x60.svg",
    alt: "Gatlinburg Skypark",
    width: 223,
    height: 60,
  },
  navGroups: [
    {
      label: "Things to Do",
      link: null,
      sections: [
        {
          title: "Our Attractions",
          links: [
            { label: "SkyLift", href: "/skylift", external: false },
            { label: "SkyDeck", href: "/skydeck", external: false },
            { label: "SkyBridge", href: "/skybridge", external: false },
          ],
        },
      ],
    },
    {
      label: "Plan Your Visit",
      link: null,
      sections: [
        {
          title: "Ticket Information",
          links: [{ label: "Tickets", href: "/tickets", external: false }],
        },
        {
          title: "Key Info",
          links: [{ label: "Hours of Operation", href: "/hours-of-operation", external: false }],
        },
      ],
    },
  ],
};

const meta = {
  title: "Components/SiteHeader",
  component: SiteHeader,
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  args: {
    chrome: SAMPLE_CHROME,
    account: <HeaderAccount user={null} />,
    cart: <CartLink count={0} />,
  },
};

export const SignedIn: Story = {
  args: {
    chrome: SAMPLE_CHROME,
    account: <HeaderAccount user={{ name: "Jordan Rivers", email: "jordan.rivers@example.com" }} />,
    cart: <CartLink count={3} />,
  },
};

export const SanityUnavailable: Story = {
  args: {
    chrome: FALLBACK_SITE_CHROME,
    account: <HeaderAccount user={null} />,
    cart: <CartLink count={null} />,
  },
};
