import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";

const meta = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
} satisfies Meta<typeof Breadcrumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Shop: Story = {
  args: { items: [{ label: "Home", href: "/" }, { label: "Shop" }] },
};

export const Product: Story = {
  args: {
    items: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/shop" },
      { label: "SkyLift + Ripley's Combo" },
    ],
  },
};
