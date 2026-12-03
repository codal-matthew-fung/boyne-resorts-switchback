import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { FALLBACK_SITE_CHROME } from "@/lib/sanity/site-chrome";

const meta = {
  title: "Components/SiteFooter",
  component: SiteFooter,
} satisfies Meta<typeof SiteFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    chrome: {
      copyright: "Gatlinburg SkyPark",
      footerGroups: [
        {
          title: "Learn More",
          links: [
            { label: "Media Inquiries", href: "/media-inquiries", external: false },
            { label: "Partners", href: "/partners", external: false },
          ],
        },
        {
          title: "Help",
          links: [
            { label: "FAQ", href: "/faq", external: false },
            {
              label: "Help Center",
              href: "https://help.gatlinburgskypark.com/s/",
              external: true,
            },
          ],
        },
      ],
      legalLinks: [
        { label: "Terms & Conditions", href: "/terms-of-sale", external: false },
        {
          label: "Privacy Policy",
          href: "https://www.boyneresorts.com/privacy-policy",
          external: true,
        },
      ],
    },
  },
};

export const SanityUnavailable: Story = {
  args: { chrome: FALLBACK_SITE_CHROME },
};
