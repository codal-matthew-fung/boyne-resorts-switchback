import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { PRODUCTS } from "@/lib/poc/products";

const meta = {
  title: "Components/ProductCard",
  component: ProductCard,
  decorators: (story) => {
    const Story = story;
    return (
      <div className="max-w-sm">
        <Story />
      </div>
    );
  },
} satisfies Meta<typeof ProductCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { product: PRODUCTS[0] },
};

export const WithoutCategory: Story = {
  args: { product: PRODUCTS[3] },
};
