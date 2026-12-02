"use client";

import { useActionState } from "react";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

// Inputs are deliberately unstyled until the form components exist.
export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="flex w-full flex-col gap-component-lg">
      <label className="flex flex-col gap-component-sm">
        <Text variant="form-label-sm" as="span">
          Email
        </Text>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="flex flex-col gap-component-sm">
        <Text variant="form-label-sm" as="span">
          Password
        </Text>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state.error && (
        <Text variant="body-sm" as="p" role="alert">
          {state.error}
        </Text>
      )}
      <Button type="submit" isLoading={pending}>
        Log in
      </Button>
    </form>
  );
}
