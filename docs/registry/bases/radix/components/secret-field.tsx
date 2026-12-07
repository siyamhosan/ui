"use client";

import { EyeIcon, EyeOffIcon, RotateCwIcon } from "lucide-react";
import { useId, useState } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { MaskedValue } from "@/registry/bases/radix/components/masked-value";
import { cn } from "@/registry/bases/radix/lib/utils";

export function SecretField({
  label,
  value,
  onRotate,
  rotating,
  rotateLabel = "Rotate",
  rotatingLabel = "Rotating",
  description,
  hideLabel,
  className,
}: {
  label: string;
  /** Keep the label for screen readers only (a table cell names it in its header). */
  hideLabel?: boolean;
  value: string;
  onRotate?: () => void;
  rotating?: boolean;
  rotateLabel?: string;
  rotatingLabel?: string;
  description?: string;
  className?: string;
}) {
  const [shown, setShown] = useState(false);
  // A rotated secret must not appear already revealed: reset on any change.
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setShown(false);
  }
  const id = useId();
  return (
    <div
      data-slot="secret-field"
      className={cn("grid min-w-0 gap-1.5", className)}
    >
      <label
        id={`${id}-l`}
        htmlFor={id}
        className={cn(
          "text-sm leading-none font-medium",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </label>
      <div className="flex min-w-0 items-center gap-1.5">
        <MaskedValue
          id={id}
          aria-labelledby={`${id}-l`}
          value={value}
          revealed={shown}
          className="flex-1"
        />
        <IconButton
          variant="outline"
          size="md"
          tooltip
          aria-pressed={shown}
          aria-label={`Show ${label}`}
          tooltipLabel={shown ? "Hide" : "Show"}
          onClick={() => setShown((s) => !s)}
          icon={shown ? <EyeOffIcon /> : <EyeIcon />}
        />
        <CopyButton
          value={value}
          label={`Copy ${label}`}
          buttonVariant="outline"
          size="md"
        />
        {onRotate ? (
          <LoadingButton
            variant="outline"
            loading={rotating}
            loadingText={rotatingLabel}
            onClick={onRotate}
          >
            <RotateCwIcon aria-hidden />
            {rotateLabel}
          </LoadingButton>
        ) : null}
      </div>
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
