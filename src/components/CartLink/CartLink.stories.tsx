import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CartLink } from "@/components/CartLink/CartLink";

const meta = {
  title: "Components/CartLink",
  component: CartLink,
  decorators: (story) => {
    const Story = story;
    return (
      <div className="flex h-20 bg-default-surface-main">
        <Story />
      </div>
    );
  },
} satisfies Meta<typeof CartLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithItems: Story = {
  args: { count: 3 },
};

export const Empty: Story = {
  args: { count: 0 },
};

export const Loading: Story = {
  args: { count: null },
};
