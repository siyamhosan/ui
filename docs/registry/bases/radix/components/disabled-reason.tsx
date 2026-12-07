import type { ComponentProps, ReactNode } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { Button } from "@/registry/bases/radix/ui/button";

const hasReason = (reason: ReactNode) =>
  reason !== undefined && reason !== null && reason !== false && reason !== "";

export function DisabledReason({
  reason,
  shown = false,
  children,
}: {
  /** Why the wrapped control is off; nothing is added when empty. */
  reason?: ReactNode;
  shown?: boolean;
  children: ReactNode;
}) {
  if (!hasReason(reason)) return <>{children}</>;
  return (
    <Hint content={reason}>
      <span className="inline-flex min-w-0 flex-col">
        {children}
        {shown ? null : <span className="sr-only">{reason}</span>}
      </span>
    </Hint>
  );
}

export function ReasonButton({
  reason,
  shown = false,
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button> & {
  /** Why the button is off; while set it stays focusable and blocks clicks. */
  reason?: ReactNode;
  shown?: boolean;
}) {
  if (!hasReason(reason))
    return (
      <Button {...props} disabled={disabled}>
        {children}
      </Button>
    );
  // A given reason replaces native `disabled`, which would drop focus.
  return (
    <Hint content={reason}>
      <Button
        {...props}
        aria-description={
          shown || typeof reason !== "string" ? undefined : reason
        }
        softDisabled
      >
        {children}
      </Button>
    </Hint>
  );
}
