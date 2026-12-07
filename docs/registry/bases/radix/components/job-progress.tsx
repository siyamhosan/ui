import {
  etaText,
  type JobCounts,
  type JobHint,
  jobSegments,
  type JobState,
  jobState,
} from "@/registry/bases/radix/components/job-progress-logic";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { JobCounts } from "@/registry/bases/radix/components/job-progress-logic";

const STATE: Record<JobState, { tone: StatusTone; label: string }> = {
  queued: { tone: "neutral", label: "Queued" },
  running: { tone: "info", label: "Running" },
  paused: { tone: "warning", label: "Paused" },
  completed: { tone: "success", label: "Completed" },
  "completed-with-failures": {
    tone: "warning",
    label: "Completed with failures",
  },
  failed: { tone: "error", label: "Failed" },
  cancelled: { tone: "neutral", label: "Cancelled" },
};

const BAR = {
  succeeded: "bg-success",
  failed: "bg-destructive",
  cancelled: "bg-muted-foreground/50",
} as const;

export function JobProgress({
  counts,
  hint,
  state: stateOverride,
  perMinute,
  label = "Progress",
  words,
  showState = true,
  className,
}: {
  counts: JobCounts;
  /** The job's real state, when counts alone cannot tell; `failed` and `cancelled` win even with work left. */
  hint?: JobHint;
  /** Forces the displayed state outright. */
  state?: JobState;
  /** Items per minute, for the ETA. */
  perMinute?: number;
  /** Accessible name of the bar. */
  label?: string;
  /** Legend words for other kinds of job, e.g. `{ succeeded: "Imported", failed: "Skipped" }`. */
  words?: Partial<
    Record<"succeeded" | "failed" | "cancelled" | "remaining", string>
  >;
  showState?: boolean;
  className?: string;
}) {
  const s = jobSegments(counts);
  const state = stateOverride ?? jobState(s, hint);
  const eta = state === "running" ? etaText(s.remaining, perMinute) : null;
  const word = {
    succeeded: words?.succeeded ?? "Succeeded",
    failed: words?.failed ?? "Failed",
    cancelled: words?.cancelled ?? "Cancelled",
    remaining: words?.remaining ?? "Remaining",
  };
  const summary = `${s.processed} of ${s.total} processed: ${s.succeeded} ${word.succeeded.toLowerCase()}, ${s.failed} ${word.failed.toLowerCase()}, ${s.cancelled} ${word.cancelled.toLowerCase()}`;
  return (
    <div
      data-slot="job-progress"
      data-state={state}
      className={cn("grid min-w-0 gap-1.5", className)}
    >
      <div className="flex items-center gap-2 text-xs">
        <span className="font-medium tabular-nums">
          {s.processed.toLocaleString("en-US")} of{" "}
          {s.total.toLocaleString("en-US")}
          <span className="font-normal text-muted-foreground">
            {" "}
            processed ({s.donePct}%)
          </span>
        </span>
        {showState ? (
          <span className="ml-auto shrink-0">
            <StatusBadge
              tone={STATE[state].tone}
              label={STATE[state].label}
              pulse={state === "running"}
            />
          </span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={s.total}
        aria-valuenow={s.processed}
        aria-valuetext={summary}
        className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        {(["succeeded", "failed", "cancelled"] as const).map((k) => (
          <span
            key={k}
            className={cn(
              BAR[k],
              "h-full transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)]",
            )}
            style={{ width: `${s.pct[k]}%` }}
          />
        ))}
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
        {(
          [
            ["succeeded", word.succeeded, s.succeeded],
            ["failed", word.failed, s.failed],
            ["cancelled", word.cancelled, s.cancelled],
            ["remaining", word.remaining, s.remaining],
          ] as const
        ).map(([k, name, v]) => (
          <div key={k} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-sm",
                k === "remaining" ? "border border-edge bg-muted" : BAR[k],
              )}
            />
            <dt>{name}</dt>
            <dd className="font-medium text-foreground tabular-nums">
              {v.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
        {eta ? <span className="tabular-nums">{eta}</span> : null}
      </dl>
    </div>
  );
}
