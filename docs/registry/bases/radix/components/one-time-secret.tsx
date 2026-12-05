"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { type ReactNode, useCallback, useId, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { MaskedValue } from "@/registry/bases/radix/components/masked-value";
import { secretCopyValue } from "@/registry/bases/radix/components/one-time-secret-logic";
import { Button } from "@/registry/bases/radix/ui/button";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";

export type SecretAction = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
};

const ACK_LABEL = "I have stored this somewhere safe";
export const ACK_FIRST = `Tick “${ACK_LABEL}” first.`;

/** A secret shown once on a dialog's success screen; `show` puts a new one up until it is acknowledged. */
export function useShownOnce() {
  const [secret, setSecret] = useState<string | null>(null);
  const [acked, setAcked] = useState(false);
  const show = useCallback((value: string | null) => {
    setSecret(value);
    setAcked(false);
  }, []);
  return {
    secret,
    show,
    acked,
    setAcked,
    closeReason:
      secret !== null && !acked
        ? { field: "Confirmation", message: ACK_FIRST }
        : null,
  };
}

export function OneTimeSecret({
  title,
  description,
  value,
  multiline,
  copyValue,
  actions,
  requireAck,
  onAcknowledgedChange,
  onDismiss,
  className,
}: {
  title: string;
  description?: string;
  value: string;
  /** `value` has several lines: shown as a block, masked line by line. */
  multiline?: boolean;
  /** Clipboard text when it differs from `value` (e.g. tab-separated for a sheet). */
  copyValue?: string;
  actions?: readonly SecretAction[];
  requireAck?: boolean;
  /** Told when the tick changes; the host then closes (no Done of its own). */
  onAcknowledgedChange?: (acked: boolean) => void;
  onDismiss: () => void;
  className?: string;
}) {
  const [shown, setShown] = useState(false);
  const [acked, setAcked] = useState(false);
  const [seenValue, setSeenValue] = useState(value);
  // A new secret starts masked and unacknowledged.
  if (seenValue !== value) {
    setSeenValue(value);
    setShown(false);
    setAcked(false);
  }
  const id = useId();
  return (
    <Callout
      tone="warning"
      title={title}
      className={className}
      dismissible={!requireAck}
      onDismiss={onDismiss}
    >
      <div data-slot="one-time-secret" className="mt-2 grid min-w-0 gap-3">
        <p className="text-sm text-muted-foreground">
          {description ??
            "This is shown once. Copy it now; it cannot be retrieved later."}
        </p>
        <div className="flex min-w-0 items-start gap-1.5">
          <MaskedValue
            id={id}
            aria-label={title}
            value={value}
            revealed={shown}
            multiline={multiline}
            className="flex-1 bg-surface"
          />
          <IconButton
            variant="outline"
            size="md"
            tooltip
            aria-pressed={shown}
            aria-label={shown ? "Hide value" : "Reveal value"}
            icon={shown ? <EyeOffIcon /> : <EyeIcon />}
            onClick={() => setShown((s) => !s)}
          />
          <CopyButton
            value={secretCopyValue(value, copyValue)}
            label="Copy value"
            buttonVariant="outline"
            size="md"
          />
        </div>
        {actions?.length ? (
          <div className="flex flex-wrap gap-2">
            {actions.map((a) => (
              <Button
                key={a.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={a.onClick}
              >
                {a.icon}
                {a.label}
              </Button>
            ))}
          </div>
        ) : null}
        {requireAck ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`${id}-ack`}
                checked={acked}
                onCheckedChange={(c) => {
                  setAcked(c === true);
                  onAcknowledgedChange?.(c === true);
                }}
              />
              <Label
                htmlFor={`${id}-ack`}
                className="cursor-pointer text-sm font-normal"
              >
                {ACK_LABEL}
              </Label>
            </div>
            {onAcknowledgedChange ? null : (
              <ReasonButton
                size="sm"
                reason={
                  acked
                    ? undefined
                    : {
                        field: "Confirmation",
                        message: ACK_FIRST,
                        focusId: `${id}-ack`,
                      }
                }
                onClick={onDismiss}
              >
                Done
              </ReasonButton>
            )}
          </div>
        ) : null}
      </div>
    </Callout>
  );
}
