import type { ComponentProps, ReactNode } from "react";

import {
  firstJump,
  jumpTo,
  type Reason,
  reasonText,
  toBlockers,
} from "@/registry/bases/radix/components/blocker-logic";
import { KbdHint } from "@/registry/bases/radix/components/field-shell";
import { Hint } from "@/registry/bases/radix/components/hint";
import { Button } from "@/registry/bases/radix/ui/button";

export function DisabledReason({
  reason: given,
  shown = false,
  children,
}: {
  /** A sentence, or the blockers (section, field, what is needed). */
  reason?: Reason | null;
  shown?: boolean;
  children: ReactNode;
}) {
  const reason = reasonText(given);
  if (!reason) return <>{children}</>;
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
  reason: given,
  shown = false,
  kbd,
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button> & {
  /** A sentence, or blockers (section, field, what is needed). With a `focusId` a click jumps to the field. */
  reason?: Reason | null;
  shown?: boolean;
  /** Shortcut chip in the label, e.g. "C"; also `aria-keyshortcuts`. Bind the key in the page. */
  kbd?: string;
}) {
  const keys = kbd ?? props["aria-keyshortcuts"];
  const reason = reasonText(given);
  const jump = firstJump(toBlockers(given));
  const chip = kbd ? <KbdHint tone="button">{kbd}</KbdHint> : null;
  if (!reason)
    return (
      <Button {...props} disabled={disabled} aria-keyshortcuts={keys}>
        {children}
        {chip}
      </Button>
    );
  // A given reason replaces native `disabled`, which would drop focus.
  return (
    <Hint content={reason}>
      <Button
        {...props}
        aria-keyshortcuts={keys}
        aria-description={shown ? undefined : reason}
        softDisabled
        onSoftDisabledClick={jump ? () => jumpTo(jump, document) : undefined}
      >
        {children}
        {chip}
      </Button>
    </Hint>
  );
}
