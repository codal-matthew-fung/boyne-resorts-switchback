import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Text } from "@/components/Text";
import { CartContents } from "../_components/CartContents";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-component-xl px-component-xl py-component-2xl">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Cart" }]}
      />
      <Text variant="heading-h1">Your cart</Text>
      {/* The cart lives in a cookie, so it streams in after the shell. */}
      <Suspense fallback={<Text variant="body-md">Loading your cart…</Text>}>
        <CartContents />
      </Suspense>
    </div>
  );
}
