import type { ProgressTone } from "@/registry/bases/radix/components/progress-bar-logic";

export type UsageState = "ok" | "near" | "at-limit" | "over" | "unlimited";

function safeUsed(used: number): number {
  return Number.isFinite(used) && used > 0 ? used : 0;
}

export function usageState(
  used: number,
  limit: number | null,
  nearAt = 0.8,
): UsageState {
  if (limit === null) return "unlimited";
  const u = safeUsed(used);
  if (u > limit) return "over";
  if (u === limit) return "at-limit";
  return u / limit >= nearAt ? "near" : "ok";
}

export function usagePercent(
  used: number,
  limit: number | null,
): number | null {
  if (limit === null) return null;
  const u = safeUsed(used);
  if (limit <= 0) return u > 0 ? 100 : 0;
  return Math.min(100, Math.max(0, (u / limit) * 100));
}

const plain = (n: number) => String(n);

export function usageText(
  used: number,
  limit: number | null,
  unit?: string,
  format: (n: number) => string = plain,
): string {
  const u = safeUsed(used);
  const suffix = unit ? ` ${unit}` : "";
  if (limit === null) return `${format(u)}${suffix} used`;
  if (u > limit)
    return `${format(u - limit)} over (${format(u)} of ${format(limit)}${suffix})`;
  return `${format(u)} of ${format(limit)}${suffix}`;
}

export function usageTone(state: UsageState): ProgressTone {
  if (state === "near") return "warning";
  if (state === "at-limit" || state === "over") return "error";
  return "default";
}

export const STATE_LABEL: Record<UsageState, string> = {
  ok: "",
  near: "near limit",
  "at-limit": "at limit",
  over: "over limit",
  unlimited: "no limit",
};

export type StackInput = { label: string; value: number };
export type StackSegment = StackInput & { width: number };

const MIN_WIDTH = 2;

// Widths are percentages of the bar; tiny non-zero parts get a minimum and the total never passes 100.
export function stackSegments(
  segments: readonly StackInput[],
  limit: number | null,
): StackSegment[] {
  const clean = segments.map((s) => ({ ...s, value: safeUsed(s.value) }));
  const sum = clean.reduce((a, s) => a + s.value, 0);
  const whole = limit !== null && limit > 0 ? Math.max(limit, sum) : sum;
  if (whole <= 0) return clean.map((s) => ({ ...s, width: 0 }));
  const raw = clean.map((s) => (s.value / whole) * 100);
  const bumped = raw.map((w) => (w > 0 && w < MIN_WIDTH ? MIN_WIDTH : w));
  const total = bumped.reduce((a, w) => a + w, 0);
  const scale = total > 100 ? 100 / total : 1;
  return clean.map((s, i) => ({ ...s, width: (bumped[i] ?? 0) * scale }));
}
