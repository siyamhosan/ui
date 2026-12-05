import type { ComponentType } from "react";

import {
  CheckCircle2Icon,
  CircleDashedIcon,
  MinusCircleIcon,
  OctagonAlertIcon,
  TriangleAlertIcon,
} from "lucide-react";

export type ReadinessState =
  | "done"
  | "warn"
  | "blocked"
  | "pending"
  | "skipped";

export type ReadinessItem = {
  id: string;
  state: ReadinessState;
  /** What was checked, e.g. "Registration window configured". */
  label: string;
  /** Why it is in this state, or what is missing. */
  detail?: string;
};

// Glyph shapes differ, so state reads without colour.
export const READINESS: Record<
  ReadinessState,
  {
    icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
    word: string;
    iconClassName: string;
  }
> = {
  done: {
    icon: CheckCircle2Icon,
    word: "Ready",
    iconClassName: "text-success",
  },
  warn: {
    icon: TriangleAlertIcon,
    word: "Needs attention",
    iconClassName: "text-warning",
  },
  blocked: {
    icon: OctagonAlertIcon,
    word: "Blocked",
    iconClassName: "text-destructive",
  },
  pending: {
    icon: CircleDashedIcon,
    word: "Not started",
    iconClassName: "text-muted-foreground",
  },
  skipped: {
    icon: MinusCircleIcon,
    word: "Skipped",
    iconClassName: "text-muted-foreground",
  },
};

export type ReadinessSummary = {
  done: number;
  /** Skipped items do not count. */
  total: number;
  blocked: number;
  warn: number;
  percent: number;
  allDone: boolean;
};

export function summarizeReadiness(
  items: readonly ReadinessItem[],
): ReadinessSummary {
  const counted = items.filter((i) => i.state !== "skipped");
  const done = counted.filter((i) => i.state === "done").length;
  return {
    done,
    total: counted.length,
    blocked: counted.filter((i) => i.state === "blocked").length,
    warn: counted.filter((i) => i.state === "warn").length,
    percent: counted.length ? Math.round((done / counted.length) * 100) : 0,
    allDone: counted.length > 0 && done === counted.length,
  };
}

export function visibleReadiness<T extends ReadinessItem>(
  items: readonly T[],
  onlyOpen: boolean,
): T[] {
  return onlyOpen
    ? items.filter((i) => i.state !== "done" && i.state !== "skipped")
    : [...items];
}

export function readinessHeadline(
  s: ReadinessSummary,
  ready = "Ready",
): string {
  if (s.total === 0) return "Nothing to check";
  if (s.allDone) return "All set";
  if (s.warn > 0 && s.done + s.warn === s.total)
    return s.warn === 1
      ? `${ready}; 1 optional item needs attention`
      : `${ready}; ${s.warn} optional items need attention`;
  const base = `${s.done} of ${s.total} ready`;
  return s.blocked ? `${base}, ${s.blocked} blocked` : base;
}
