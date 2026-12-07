import type * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/registry/bases/radix/lib/utils";

// State variants (btn-hover, btn-active, btn-focus in globals.css) also match `data-force`,
// which pins a state without a pointer. Gradient stops use registered custom properties so hover eases.
const SOLID_PRESS =
  "btn-active:translate-y-px btn-active:[--bg-from:color-mix(in_oklab,var(--btn-grad-from)_92%,black)] btn-active:[--bg-to:color-mix(in_oklab,var(--btn-grad-to)_92%,black)] btn-active:shadow-[inset_0_1px_2px_rgb(0_0_0/0.22)]";
const SOLID_SHADOW =
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.24),0_1px_2px_rgb(0_0_0/0.14)] btn-hover:[--bg-from:color-mix(in_oklab,var(--btn-grad-from)_86%,white)] btn-hover:[--bg-to:color-mix(in_oklab,var(--btn-grad-to)_86%,white)]";
// Literal class strings, since Tailwind cannot see classes built from template parts.
const SOLID_DEFAULT = `[--btn-grad-from:var(--btn-from)] [--btn-grad-to:var(--btn-to)] [--bg-from:var(--btn-from)] [--bg-to:var(--btn-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const SOLID_DANGER = `[--btn-grad-from:var(--btn-danger-from)] [--btn-grad-to:var(--btn-danger-to)] [--bg-from:var(--btn-danger-from)] [--bg-to:var(--btn-danger-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const SOLID_SUCCESS = `[--btn-grad-from:var(--btn-success-from)] [--btn-grad-to:var(--btn-success-to)] [--bg-from:var(--btn-success-from)] [--bg-to:var(--btn-success-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const SOLID_WARNING = `[--btn-grad-from:var(--btn-warning-from)] [--btn-grad-to:var(--btn-warning-to)] [--bg-from:var(--btn-warning-from)] [--bg-to:var(--btn-warning-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const SOLID_INFO = `[--btn-grad-from:var(--btn-info-from)] [--btn-grad-to:var(--btn-info-to)] [--bg-from:var(--btn-info-from)] [--bg-to:var(--btn-info-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const SOLID_NEUTRAL = `[--btn-grad-from:var(--btn-neutral-from)] [--btn-grad-to:var(--btn-neutral-to)] [--bg-from:var(--btn-neutral-from)] [--bg-to:var(--btn-neutral-to)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) ${SOLID_SHADOW} ${SOLID_PRESS}`;
const TONAL =
  "border-[color:color-mix(in_oklab,var(--t)_32%,transparent)] bg-[color-mix(in_oklab,var(--t)_9%,var(--card))] text-[color:var(--ti)] shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.05)] btn-hover:bg-[color-mix(in_oklab,var(--t)_16%,var(--card))] btn-active:translate-y-px btn-active:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)] dark:bg-[color-mix(in_oklab,var(--t)_16%,var(--card))] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.3)] dark:btn-hover:bg-[color-mix(in_oklab,var(--t)_24%,var(--card))]";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border text-sm font-medium whitespace-nowrap outline-hidden disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 btn-focus:ring-2 btn-focus:ring-ring btn-focus:ring-offset-2 btn-focus:ring-offset-background [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: `border-[color:var(--btn-edge)] text-white ${SOLID_DEFAULT}`,
        // `danger` is the canonical name; `destructive` stays as an alias for existing call sites.
        destructive: `border-[color:var(--btn-danger-edge)] text-white ${SOLID_DANGER}`,
        danger: `border-[color:var(--btn-danger-edge)] text-white ${SOLID_DANGER}`,
        success: `border-[color:var(--btn-success-edge)] text-[color:var(--btn-success-fg)] ${SOLID_SUCCESS}`,
        warning: `border-[color:var(--btn-warning-edge)] text-[color:var(--btn-warning-fg)] ${SOLID_WARNING}`,
        info: `border-[color:var(--btn-info-edge)] text-[color:var(--btn-info-fg)] ${SOLID_INFO}`,
        neutral: `border-[color:var(--btn-neutral-edge)] text-[color:var(--btn-neutral-fg)] ${SOLID_NEUTRAL}`,
        soft: `[--t:var(--btn-to)] [--ti:var(--btn-ink)] ${TONAL}`,
        "success-soft": `[--t:var(--btn-success-to)] [--ti:var(--btn-success-ink)] ${TONAL}`,
        "warning-soft": `[--t:var(--btn-warning-to)] [--ti:var(--btn-warning-ink)] ${TONAL}`,
        "info-soft": `[--t:var(--btn-info-to)] [--ti:var(--btn-info-ink)] ${TONAL}`,
        "danger-soft": `[--t:var(--btn-danger-to)] [--ti:var(--btn-danger-ink)] ${TONAL}`,
        outline:
          "border-[color:var(--btn-sec-edge)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.06)] [--bg-from:var(--btn-sec-from)] [--bg-to:var(--btn-sec-to)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_1px_2px_rgb(0_0_0/0.3)] btn-hover:[--bg-from:var(--btn-sec-hover)] btn-hover:[--bg-to:var(--btn-sec-hover)] btn-active:translate-y-px btn-active:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]",
        secondary:
          "border-[color:var(--btn-sec-edge)] bg-gradient-to-b from-(--bg-from) to-(--bg-to) text-secondary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_1px_2px_rgb(0_0_0/0.05)] [--bg-from:var(--btn-sec-to)] [--bg-to:color-mix(in_oklab,var(--btn-sec-to)_92%,var(--foreground))] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.3)] btn-hover:[--bg-from:color-mix(in_oklab,var(--btn-sec-to)_92%,var(--foreground))] btn-hover:[--bg-to:color-mix(in_oklab,var(--btn-sec-to)_84%,var(--foreground))] dark:btn-hover:[--bg-from:color-mix(in_oklab,var(--btn-sec-to)_88%,white)] dark:btn-hover:[--bg-to:color-mix(in_oklab,var(--btn-sec-to)_80%,white)] btn-active:translate-y-px btn-active:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]",
        ghost:
          "border-transparent text-foreground btn-hover:border-[color:var(--btn-sec-edge)] btn-hover:bg-accent btn-active:translate-y-px",
        link: "border-transparent text-[color:var(--btn-from)] underline-offset-4 dark:text-[color:var(--btn-from)] btn-hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        // Text-link sizing: no height or padding, inherits the surrounding font (use with variant="link").
        inline:
          "h-auto gap-1 rounded-xs border-0 p-0 font-[inherit] text-[length:inherit]",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariants>["variant"]
>;

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  softDisabled = false,
  onSoftDisabledClick,
  onClick,
  onClickCapture,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Looks disabled and uses `aria-disabled`, so it stays focusable and a tooltip can explain why. */
    softDisabled?: boolean;
    /** Runs when a `softDisabled` button is clicked or activated (e.g. jump to the field that blocks it). */
    onSoftDisabledClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-disabled={softDisabled ? true : undefined}
      onClick={
        softDisabled
          ? (event: React.MouseEvent<HTMLButtonElement>) => {
              event.preventDefault();
              event.stopPropagation();
              onSoftDisabledClick?.(event);
            }
          : onClick
      }
      // Capture phase: with `asChild` the child (a link) handles its own click
      // first, so blocking only in the bubble phase would still navigate.
      onClickCapture={
        softDisabled
          ? (event: React.MouseEvent<HTMLButtonElement>) => {
              event.preventDefault();
              event.stopPropagation();
            }
          : onClickCapture
      }
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants, type ButtonVariant };
