import type { Metadata } from "next";
import { AccountContent } from "./AccountContent";

export const metadata: Metadata = { title: "My Account" };

// Blocking rather than streamed: the session check runs before anything is sent, so a signed-out
// visitor gets a real redirect to sign-in instead of a streamed client-side one.
export const instant = false;

export default function AccountPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-component-xl py-component-2xl">
      <AccountContent />
    </div>
  );
}
