import Link from "next/link";
import type { ReactNode } from "react";

export type LinkButtonProps = {
  href: string;
  variant?: "solid" | "outline";
  children: ReactNode;
};

const BASE =
  "inline-flex h-component-3xl items-center justify-center rounded-button px-component-lg text-button-md font-button transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

const VARIANTS = {
  solid: "bg-button-primary text-default-surface-main hover:opacity-90",
  outline: "border border-button-primary text-button-primary hover:bg-default-surface-subtle",
} as const;

/**
 * A link styled like Button, safe to render from Server Components. Button's link mode attaches
 * an onClick handler, so it only works inside Client Components.
 */
export function LinkButton({ href, variant = "solid", children }: LinkButtonProps) {
  return (
    <Link href={href} className={`${BASE} ${VARIANTS[variant]}`}>
      {children}
    </Link>
  );
}
