import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LinkButton } from "@/components/LinkButton/LinkButton";

const meta = {
  title: "Components/LinkButton",
  component: LinkButton,
} satisfies Meta<typeof LinkButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Solid: Story = {
  args: { href: "/shop", children: "Browse the shop" },
};

export const Outline: Story = {
  args: { href: "/shop", variant: "outline", children: "Browse the shop" },
};
