import { Suspense } from "react";
import { AccountContent } from "./AccountContent";

export default function LoginPage() {
  // The session is read inside Suspense because it depends on the request cookies.
  return (
    <Suspense fallback={null}>
      <AccountContent />
    </Suspense>
  );
}
