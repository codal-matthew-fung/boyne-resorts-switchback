import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SampleDataTag } from "@/components/SampleDataTag";
import { Text } from "@/components/Text";
import { PlanYourVisit } from "./_components/PlanYourVisit";
import { ShopResults } from "./_components/ShopResults";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-component-xl px-component-xl py-component-2xl">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />
      <div className="flex flex-col gap-component-sm">
        <Text variant="heading-h1">Shop</Text>
        <div className="flex flex-wrap items-center gap-component-sm">
          <Text variant="body-lg" className="text-subtle">
            Tickets, passes and gift cards for Gatlinburg SkyPark.
          </Text>
          <SampleDataTag label="Sample prices" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-component-2xl lg:grid-cols-[1fr_18rem]">
        {/* The category comes from the URL, so the grid streams in after the shell. */}
        <Suspense fallback={<Text variant="body-md">Loading products…</Text>}>
          <ShopResults searchParams={searchParams} />
        </Suspense>
        <PlanYourVisit />
      </div>
    </div>
  );
}
