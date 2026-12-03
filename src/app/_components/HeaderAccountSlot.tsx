import { HeaderAccount } from "@/components/HeaderAccount";
import { getCurrentUser } from "@/lib/poc/current-user";

/** Reads the session for this request and renders the header account entry. Wrap in Suspense. */
export async function HeaderAccountSlot() {
  const user = await getCurrentUser();
  return <HeaderAccount user={user} />;
}
