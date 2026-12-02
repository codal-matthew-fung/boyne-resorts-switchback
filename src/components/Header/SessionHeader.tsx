import { isLoggedIn } from "@/lib/session";
import { Header } from "./Header";

/** Reads the login cookie and renders the header in the matching state. Wrap in Suspense. */
export async function SessionHeader() {
  const loggedIn = await isLoggedIn();
  return <Header loggedIn={loggedIn} />;
}
