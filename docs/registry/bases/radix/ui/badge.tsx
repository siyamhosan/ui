import type * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/registry/bases/radix/lib/utils";

export const TONE_VAR = {
  success: "[--tone:var(--success)] [--tone-soft:var(--success-soft)]",
  warning: "[--tone:var(--warning)] [--tone-soft:var(--warning-soft)]",
  error: "[--tone:var(--danger)] [--tone-soft:var(--danger-soft)]",
  info: "[--tone:var(--info)] [--tone-soft:var(--info-soft)]",
  neutral: "[--tone:var(--muted-foreground)] [--tone-soft:var(--neutral-soft)]",
} as const;

export const TONE_PANEL =
  "border-[color:color-mix(in_oklab,var(--tone)_28%,var(--edge))] bg-[var(--tone-soft)] text-foreground shadow-[var(--depth-sm)]";

const TONE_SURFACE = `${TONE_PANEL} before:size-1.5 before:shrink-0 before:rounded-full before:bg-[color:var(--tone)] has-[>svg]:before:hidden`;

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive: `${TONE_VAR.error} ${TONE_SURFACE} focus-visible:ring-destructive/20`,
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        success: `${TONE_VAR.success} ${TONE_SURFACE}`,
        warning: `${TONE_VAR.warning} ${TONE_SURFACE}`,
        info: `${TONE_VAR.info} ${TONE_SURFACE}`,
        danger: `${TONE_VAR.error} ${TONE_SURFACE}`,
        neutral: `${TONE_VAR.neutral} ${TONE_SURFACE}`,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
