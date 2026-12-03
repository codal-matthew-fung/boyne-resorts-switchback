import type { Metadata } from "next";
import { Suspense } from "react";
import { Text } from "@/components/Text";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/account/sign-in">) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-component-lg px-component-xl py-component-3xl">
      <Text variant="heading-h1">Sign in</Text>
      <Text variant="body-lg">
        In production this step is Auth0 Universal Login for the Boyne tenant, shared by the
        brochure site and the shop. Auth0 is not configured for this proof of concept, so this page
        stands in for it and signs you in as a sample customer.
      </Text>
      <Suspense fallback={<Text variant="body-md">Loading…</Text>}>
        <SignInForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
