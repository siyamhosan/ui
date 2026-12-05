import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

export type SlaState = "ok" | "due-soon" | "breached";

export type SlaReading = {
  state: SlaState;
  tone: StatusTone;
  /** Short text, e.g. "2h 10m left" or "45m over". */
  label: string;
  /** Minutes until the target; negative once breached. */
  remainingMinutes: number;
};

const DUE_SOON_FRACTION = 0.25;

export function formatSpan(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) {
    const rest = m % 60;
    return rest === 0 ? `${h}h` : `${h}h ${String(rest).padStart(2, "0")}m`;
  }
  const d = Math.floor(h / 24);
  const hours = h % 24;
  return hours === 0 ? `${d}d` : `${d}d ${hours}h`;
}

export function slaReading(
  ageMinutes: number,
  targetMinutes: number,
): SlaReading {
  const remaining = targetMinutes - Math.max(0, ageMinutes);
  if (remaining < 0 || targetMinutes <= 0) {
    return {
      state: "breached",
      tone: "error",
      label: `${formatSpan(-remaining)} over`,
      remainingMinutes: remaining,
    };
  }
  const soon = remaining <= targetMinutes * DUE_SOON_FRACTION;
  return {
    state: soon ? "due-soon" : "ok",
    tone: soon ? "warning" : "success",
    label: `${formatSpan(remaining)} left`,
    remainingMinutes: remaining,
  };
}

export function bySlaUrgency<T>(
  items: readonly T[],
  remaining: (item: T) => number,
): T[] {
  return [...items].sort((a, b) => remaining(a) - remaining(b));
}
