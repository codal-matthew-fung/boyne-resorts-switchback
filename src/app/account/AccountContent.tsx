import { Text } from "@/components/Text";
import { getSessionOrRedirect } from "@/lib/session";

// Reads the session, so it must render inside Suspense.
export async function AccountContent() {
  await getSessionOrRedirect();

  return (
    <div className="flex flex-1 flex-col items-start justify-start gap-component-lg p-component-xl">
      <Text variant="heading-h1">My Account</Text>
    </div>
  );
}
