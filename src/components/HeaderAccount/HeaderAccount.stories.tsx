import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HeaderAccount } from "@/components/HeaderAccount/HeaderAccount";

const meta = {
  title: "Components/HeaderAccount",
  component: HeaderAccount,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/shop" } } },
  decorators: (story) => {
    const Story = story;
    return (
      <div className="relative flex h-20 justify-end border-b border-default-surface-track">
        <Story />
      </div>
    );
  },
} satisfies Meta<typeof HeaderAccount>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  args: { user: null },
};

export const SignedIn: Story = {
  args: { user: { name: "Jordan Rivers", email: "jordan.rivers@example.com" } },
};
