"use client";

import { useEffect, useState } from "react";

import { DateTimeRangeField } from "@/registry/bases/radix/components/datetime-field";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { SwitchField } from "@/registry/bases/radix/components/switch-field";
import {
  phaseSummary,
  type WindowPhase,
  windowPhase,
  type WindowValue,
} from "@/registry/bases/radix/components/window-schedule-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { WindowValue } from "@/registry/bases/radix/components/window-schedule-logic";

const PHASE: Record<WindowPhase, { label: string; tone: StatusTone }> = {
  disabled: { label: "Not scheduled", tone: "neutral" },
  incomplete: { label: "Incomplete", tone: "warning" },
  invalid: { label: "Invalid range", tone: "error" },
  before: { label: "Not open yet", tone: "info" },
  open: { label: "Open", tone: "success" },
  after: { label: "Closed", tone: "neutral" },
};

const TRACK: { id: "before" | "open" | "after"; label: string }[] = [
  { id: "before", label: "Before" },
  { id: "open", label: "Open" },
  { id: "after", label: "Closed" },
];

// Null until mounted so the server and client render the same markup.
function useNow(override?: Date) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (override) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, [override]);
  return override ?? now;
}

function PhaseTrack({ phase }: { phase: WindowPhase }) {
  return (
    <ol
      aria-label="Window phases"
      data-slot="window-track"
      className="grid grid-cols-3 gap-1"
    >
      {TRACK.map((t) => {
        const on = t.id === phase;
        return (
          <li
            key={t.id}
            aria-current={on ? "step" : undefined}
            className={cn(
              "rounded-md border px-2 py-1 text-center text-xs transition-colors duration-[var(--dur-base)]",
              on
                ? "border-primary/40 bg-primary/10 font-medium text-foreground"
                : "border-edge text-muted-foreground",
            )}
          >
            {t.label}
            {on ? <span className="sr-only"> (now)</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function formatAt(iso: string | null, zone: string) {
  if (!iso) return "not set";
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: zone,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function WindowSchedule({
  value,
  onChange,
  timezones,
  now: nowProp,
  variant = "field",
  label = "Schedule a window",
  description = "Only active between the open and close times.",
  error,
  disabled,
  className,
}: {
  value: WindowValue;
  /** Required for `field`. */
  onChange?(next: WindowValue): void;
  /** IANA names offered in the timezone select (`field`). */
  timezones?: readonly string[];
  /** Fixed clock for demos and tests. */
  now?: Date;
  variant?: "field" | "summary";
  /** Switch label (`field`). */
  label?: string;
  /** Switch help text (`field`). */
  description?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}) {
  const now = useNow(nowProp);
  const phase = now ? windowPhase(value, now) : null;
  const meta = phase ? PHASE[phase] : null;
  const summary = now && phase ? phaseSummary(value, now) : null;

  const status = (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
      {meta ? (
        <span aria-live="polite">
          <StatusBadge
            tone={meta.tone}
            label={meta.label}
            live={phase === "open"}
          />
        </span>
      ) : null}
      <p className="min-w-0 text-sm text-pretty text-muted-foreground">
        {summary}
      </p>
    </div>
  );

  if (variant === "summary") {
    return (
      <div
        data-slot="window-schedule"
        data-variant="summary"
        data-phase={phase ?? undefined}
        className={cn("grid min-w-0 gap-2", className)}
      >
        {status}
        {now ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatAt(value.opensAt, value.timezone)} to{" "}
            {formatAt(value.closesAt, value.timezone)} ({value.timezone})
          </p>
        ) : null}
      </div>
    );
  }

  const patch = (p: Partial<WindowValue>) => onChange?.({ ...value, ...p });
  return (
    <div
      data-slot="window-schedule"
      data-variant="field"
      data-phase={phase ?? undefined}
      className={cn("grid min-w-0 gap-4", className)}
    >
      <SwitchField
        label={label}
        description={description}
        checked={value.enabled}
        onChange={(enabled) => patch({ enabled })}
        disabled={disabled}
      />
      {value.enabled ? (
        <>
          <DateTimeRangeField
            label="Opens and closes"
            value={{
              start: value.opensAt ?? undefined,
              end: value.closesAt ?? undefined,
            }}
            onChange={(r) =>
              patch({ opensAt: r.start ?? null, closesAt: r.end ?? null })
            }
            timeZone={value.timezone}
            disabled={disabled}
            error={
              error ??
              (phase === "invalid" ? (summary ?? undefined) : undefined)
            }
          />
          {timezones?.length ? (
            <SelectField
              label="Timezone"
              value={value.timezone}
              onChange={(timezone) => patch({ timezone })}
              options={timezones.map((z) => ({ value: z, label: z }))}
              disabled={disabled}
            />
          ) : null}
          {phase ? <PhaseTrack phase={phase} /> : null}
        </>
      ) : null}
      {status}
    </div>
  );
}
