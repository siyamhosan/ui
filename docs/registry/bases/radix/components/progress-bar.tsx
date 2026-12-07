import {
  clampPercent,
  formatPercent,
  type ProgressTone,
  SWEEP_CLASS,
  TONE_CLASS,
} from "@/registry/bases/radix/components/progress-bar-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Progress } from "@/registry/bases/radix/ui/progress";

export function ProgressBar({
  label,
  value,
  tone = "default",
  showValue = true,
  className,
}: {
  label: string;
  /** 0-100. Omit for indeterminate. */
  value?: number;
  tone?: ProgressTone;
  /** Show the percent text, reserving its column on an indeterminate bar so stacked bars align. */
  showValue?: boolean;
  className?: string;
}) {
  const indeterminate = value === undefined;
  return (
    <div
      data-slot="progress-bar"
      data-tone={tone}
      className={cn("flex min-w-0 items-center gap-3", className)}
    >
      {indeterminate ? (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuetext="In progress"
          className={cn(
            "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
            TONE_CLASS[tone],
          )}
        >
          <span
            className={cn(
              "absolute inset-y-0 left-0 w-1/3 -translate-x-full animate-out rounded-full ease-in-out animation-duration-[1.5s] repeat-infinite slide-out-to-right-[400%] motion-reduce:translate-x-0 motion-reduce:animate-none",
              SWEEP_CLASS[tone],
            )}
          />
        </div>
      ) : (
        <Progress
          value={clampPercent(value)}
          aria-label={label}
          className={TONE_CLASS[tone]}
        />
      )}
      {showValue ? (
        <span
          aria-hidden={indeterminate || undefined}
          className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums"
        >
          {indeterminate ? null : formatPercent(value)}
        </span>
      ) : null}
    </div>
  );
}
