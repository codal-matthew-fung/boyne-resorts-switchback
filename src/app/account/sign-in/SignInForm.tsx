import { Text } from "@/components/Text";
import { safeCallbackUrl } from "@/lib/poc/callback-url";
import { POC_USER } from "@/lib/poc/session";
import { SignInButton } from "./SignInButton";

export type SignInFormProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Reads `?callbackUrl=`, so it renders inside Suspense. */
export async function SignInForm({ searchParams }: SignInFormProps) {
  const raw = (await searchParams).callbackUrl;
  const callbackUrl = safeCallbackUrl(Array.isArray(raw) ? raw[0] : raw);

  return (
    <div className="flex flex-col items-start gap-component-md">
      <Text variant="body-md" as="p">
        {`You will be signed in as ${POC_USER.name} (${POC_USER.email}) and returned to `}
        <code className="font-mono">{callbackUrl}</code>.
      </Text>
      <SignInButton callbackUrl={callbackUrl} />
    </div>
  );
}
