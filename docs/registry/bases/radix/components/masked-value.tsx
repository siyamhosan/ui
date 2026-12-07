import type { ComponentProps } from "react";

import {
  maskLines,
  maskSecret,
  secretLines,
} from "@/registry/bases/radix/components/masked-value-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export function MaskedValue({
  value,
  revealed,
  multiline,
  hiddenLabel = "Hidden",
  className,
  ...props
}: Omit<ComponentProps<"output">, "children"> & {
  value: string;
  revealed: boolean;
  /** `value` has several lines: shown as a block instead of one truncated line. */
  multiline?: boolean;
  /** Spoken in place of the dots while masked. */
  hiddenLabel?: string;
}) {
  if (multiline) {
    return (
      <output
        data-slot="masked-value"
        data-revealed={revealed || undefined}
        aria-live="off"
        className={cn(
          "block min-w-0 rounded-md border border-edge bg-muted/50 px-3 py-2 font-mono text-sm",
          className,
        )}
        {...props}
      >
        {revealed ? null : <span className="sr-only">{hiddenLabel}</span>}
        {(revealed ? secretLines(value) : maskLines(value)).map((line, i) => (
          <span
            key={i}
            aria-hidden={revealed ? undefined : true}
            className="block min-h-[1lh] break-all whitespace-pre-wrap"
          >
            {line}
          </span>
        ))}
      </output>
    );
  }
  return (
    <output
      data-slot="masked-value"
      data-revealed={revealed || undefined}
      aria-live="off"
      className={cn(
        "flex h-9 min-w-0 items-center rounded-md border border-edge bg-muted/50 px-3 font-mono text-sm",
        className,
      )}
      {...props}
    >
      {revealed ? (
        <span className="truncate">{value}</span>
      ) : (
        <>
          <span className="sr-only">{hiddenLabel}</span>
          <span aria-hidden className="truncate">
            {maskSecret(value)}
          </span>
        </>
      )}
    </output>
  );
}
