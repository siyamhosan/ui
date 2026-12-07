import type { ReactNode } from "react";

import { AlertTriangleIcon, CircleAlertIcon } from "lucide-react";
import { useId } from "react";

import {
  type ProgressTone,
  TONE_CLASS,
} from "@/registry/bases/radix/components/progress-bar-logic";
import { segmentFill } from "@/registry/bases/radix/components/segment-bar-logic";
import {
  stackSegments,
  STATE_LABEL,
  usagePercent,
  usageState,
  usageText,
  usageTone,
} from "@/registry/bases/radix/components/usage-meter-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Progress } from "@/registry/bases/radix/ui/progress";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type UsageMeterProps = {
  label: string;
  /** Use `undefined` or `NaN` for an unknown value; it shows a dash. */
  used: number;
  /** `null` means unlimited. */
  limit: number | null;
  unit?: string;
  format?: (n: number) => string;
  /** Fraction of the limit where the meter turns to its near state. */
  thresholds?: { near: number };
  variant?: "bar" | "inline";
  /** `auto` follows the state. */
  tone?: "auto" | ProgressTone;
  hint?: ReactNode;
  /** Shows a ghost reset button, disabled while nothing is used. */
  onReset?: () => void;
  loading?: boolean;
  className?: string;
};

function StateIcon({ state }: { state: ReturnType<typeof usageState> }) {
  if (state === "near")
    return <AlertTriangleIcon aria-hidden className="size-3.5" />;
  if (state === "at-limit" || state === "over")
    return <CircleAlertIcon aria-hidden className="size-3.5" />;
  return null;
}

const STATE_TEXT = {
  ok: "text-muted-foreground",
  near: "text-warning",
  "at-limit": "text-destructive",
  over: "text-destructive",
  unlimited: "text-muted-foreground",
} as const;

function UsageMeter({
  label,
  used,
  limit,
  unit,
  format,
  thresholds,
  variant = "bar",
  tone = "auto",
  hint,
  onReset,
  loading,
  className,
}: UsageMeterProps) {
  const labelId = useId();
  const unknown = used === undefined || Number.isNaN(used);
  const state = usageState(used, limit, thresholds?.near);
  const percent = usagePercent(used, limit);
  const text = unknown ? "-" : usageText(used, limit, unit, format);
  const stateLabel = STATE_LABEL[state];
  const barTone = tone === "auto" ? usageTone(state) : tone;
  const valueText = unknown
    ? "Unavailable"
    : stateLabel
      ? `${text}, ${stateLabel}`
      : text;
  const meterProps =
    limit === null || unknown
      ? {}
      : ({
          role: "meter",
          "aria-valuemin": 0,
          "aria-valuemax": limit,
          "aria-valuenow": Math.min(Math.max(used, 0), limit),
          "aria-valuetext": valueText,
          "aria-labelledby": labelId,
        } as const);

  const bar =
    limit === null || unknown ? null : (
      <div className="relative min-w-0 flex-1">
        <Progress
          value={percent ?? 0}
          role="presentation"
          aria-hidden
          className={cn(
            variant === "inline" ? "h-1.5 w-10 flex-none" : "h-2",
            TONE_CLASS[barTone],
          )}
        />
        {state === "over" ? (
          <span
            aria-hidden
            className="absolute inset-y-[-2px] right-0 w-0.5 rounded-full bg-destructive"
          />
        ) : null}
      </div>
    );

  if (variant === "inline") {
    return (
      <div
        data-slot="usage-meter"
        data-variant="inline"
        data-state={state}
        {...meterProps}
        className={cn(
          "inline-flex items-center gap-2 text-xs tabular-nums",
          className,
        )}
      >
        <span id={labelId} className="sr-only">
          {label}
        </span>
        {loading ? (
          <Skeleton className="h-3 w-16" />
        ) : (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-1",
                STATE_TEXT[state],
              )}
            >
              <StateIcon state={state} />
              {text}
            </span>
            {bar}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      data-slot="usage-meter"
      data-variant="bar"
      data-state={state}
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span id={labelId} className="text-[13px] font-medium">
          {label}
        </span>
        <span className="flex items-center gap-2">
          {loading ? (
            <Skeleton className="h-4 w-20" />
          ) : (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[13px] tabular-nums",
                STATE_TEXT[state],
              )}
            >
              <StateIcon state={state} />
              {text}
              {stateLabel && state !== "over" && state !== "unlimited" ? (
                <span className="sr-only">, {stateLabel}</span>
              ) : null}
            </span>
          )}
          {onReset ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={unknown || used <= 0}
              onClick={onReset}
            >
              Reset<span className="sr-only"> {label}</span>
            </Button>
          ) : null}
        </span>
      </div>
      {loading ? (
        <Skeleton className="h-2 w-full" />
      ) : limit === null ? null : unknown ? (
        <div aria-hidden className="h-2 w-full rounded-full bg-primary/20" />
      ) : (
        <div {...meterProps} className="flex">
          {bar}
        </div>
      )}
      {hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </div>
  );
}

type UsageMeterGroupProps = {
  children?: ReactNode;
  /** One bar split between several consumers. */
  segments?: readonly { label: string; value: number }[];
  limit?: number | null;
  /** Accessible name of the segmented bar. */
  label?: string;
  className?: string;
};

function UsageMeterGroup({
  children,
  segments,
  limit = null,
  label = "Usage by consumer",
  className,
}: UsageMeterGroupProps) {
  const parts = segments ? stackSegments(segments, limit) : null;
  const total = parts ? parts.reduce((sum, p) => sum + p.value, 0) : 0;
  return (
    <div
      data-slot="usage-meter-group"
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      {parts ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{label}</span>
            <span className="text-muted-foreground tabular-nums">
              {limit !== null ? `${total} of ${limit}` : `${total} used`}
            </span>
          </div>
          <div
            role="img"
            aria-label={`${label}: ${parts.map((p) => `${p.label} ${p.value}`).join(", ")}`}
            className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-primary/20"
          >
            {parts.map((p, i) => (
              <span
                key={p.label}
                className={cn("h-full", segmentFill(i, "categorical"))}
                style={{ width: `${p.width}%` }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {parts.map((p, i) => (
              <li key={p.label} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    segmentFill(i, "categorical"),
                  )}
                />
                {p.label}
                <span className="text-foreground tabular-nums">{p.value}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {children}
    </div>
  );
}

export { UsageMeter, UsageMeterGroup };
export type { UsageMeterGroupProps, UsageMeterProps };
