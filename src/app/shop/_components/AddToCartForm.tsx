"use client";

import { useActionState, useId } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { MAX_QTY } from "@/lib/poc/cart";
import { addToCartAction, type AddToCartState } from "../actions";

export type AddToCartFormProps = {
  slug: string;
};

const initialState: AddToCartState = { status: "idle", message: "" };

export function AddToCartForm({ slug }: AddToCartFormProps) {
  const [state, formAction, pending] = useActionState(addToCartAction, initialState);
  const qtyId = useId();

  return (
    <form action={formAction} className="flex flex-col gap-component-md">
      <input type="hidden" name="slug" value={slug} />
      <div className="flex flex-wrap items-end gap-component-md">
        <div className="flex flex-col gap-component-xs">
          <Text variant="form-label-sm" htmlFor={qtyId}>
            Quantity
          </Text>
          <input
            id={qtyId}
            name="qty"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QTY}
            defaultValue={1}
            required
            className="h-component-3xl w-24 rounded-input border border-border-default bg-default-surface-main px-component-md font-body text-body-md text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          />
        </div>
        <Button type="submit" isLoading={pending}>
          Add to cart
        </Button>
      </div>
      {/* Announced politely, so screen reader users hear the result without losing focus. */}
      <div role="status" aria-live="polite" className="min-h-6">
        {state.status === "added" && (
          <Text variant="body-md" as="p">
            {state.message}{" "}
            <Link
              href="/shop/cart"
              className="font-link text-link-md text-link-default underline underline-offset-4 hover:text-link-hover"
            >
              View cart
            </Link>
          </Text>
        )}
        {state.status === "error" && (
          <Text variant="body-md" as="p" className="text-status-critical-strong">
            {state.message}
          </Text>
        )}
      </div>
    </form>
  );
}
