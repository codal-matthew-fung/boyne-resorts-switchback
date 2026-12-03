import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteLink } from "@/components/SiteLink/SiteLink";

const meta = {
  title: "Components/SiteLink",
  component: SiteLink,
  args: { className: "font-link text-link-md text-link-default underline" },
} satisfies Meta<typeof SiteLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AppPath: Story = {
  args: { href: "/shop", children: "Shop (this app, client navigation)" },
};

export const BrochurePath: Story = {
  args: { href: "/skylift", children: "SkyLift (brochure site, full page load)" },
};

export const External: Story = {
  args: {
    href: "https://help.gatlinburgskypark.com/s/",
    external: true,
    children: "Help Center (external)",
  },
};
