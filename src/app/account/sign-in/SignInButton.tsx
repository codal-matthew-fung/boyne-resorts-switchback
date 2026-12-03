"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { signInAction, type SignInState } from "./actions";

export type SignInButtonProps = {
  callbackUrl: string;
};

const initialState: SignInState = { fullPageUrl: null };

/** Submits the sign-in action, then loads a brochure destination as a full page. */
export function SignInButton({ callbackUrl }: SignInButtonProps) {
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  useEffect(() => {
    if (state.fullPageUrl) {
      window.location.assign(state.fullPageUrl);
    }
  }, [state.fullPageUrl]);

  return (
    <form action={formAction} className="flex flex-col items-start gap-component-md">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <Button type="submit" size="lg" isLoading={pending || Boolean(state.fullPageUrl)}>
        Sign in with Auth0 (POC stand-in)
      </Button>
      {state.fullPageUrl && (
        // Shown while the page loads, and the way on if JavaScript is off.
        <Text variant="body-md" as="p" role="status">
          {"You are signed in. "}
          <a
            href={state.fullPageUrl}
            className="font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover"
          >
            Continue
          </a>
        </Text>
      )}
    </form>
  );
}
