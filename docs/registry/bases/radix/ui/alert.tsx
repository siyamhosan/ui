import type * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_PANEL, TONE_VAR } from "@/registry/bases/radix/ui/badge";

const TONE_SURFACE = `${TONE_PANEL} [&>svg]:text-[color:var(--tone)] *:data-[slot=alert-description]:text-foreground/75`;

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default:
          "border-edge bg-card text-card-foreground shadow-[var(--depth-sm)]",
        destructive: `${TONE_VAR.error} ${TONE_SURFACE}`,
        success: `${TONE_VAR.success} ${TONE_SURFACE}`,
        warning: `${TONE_VAR.warning} ${TONE_SURFACE}`,
        info: `${TONE_VAR.info} ${TONE_SURFACE}`,
        danger: `${TONE_VAR.error} ${TONE_SURFACE}`,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, alertVariants, AlertTitle, AlertDescription };
