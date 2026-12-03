import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SampleDataTag } from "@/components/SampleDataTag/SampleDataTag";

const meta = {
  title: "Components/SampleDataTag",
  component: SampleDataTag,
} satisfies Meta<typeof SampleDataTag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SamplePrice: Story = {
  args: { label: "Sample price" },
};
