import { resolveViewState } from "@/registry/bases/radix/components/view-state-logic";

export type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type Breakpoint = "base" | "sm" | "md" | "lg" | "xl";
export type ResponsiveSpan =
  | number
  | Partial<Record<Breakpoint, number | undefined>>;

export const BREAKPOINTS: readonly Breakpoint[] = [
  "base",
  "sm",
  "md",
  "lg",
  "xl",
];

// Literal classes, since Tailwind must see them whole.
const SPAN_CLASS: Record<Breakpoint, Record<number, string>> = {
  base: {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
  },
  sm: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    4: "sm:col-span-4",
    5: "sm:col-span-5",
    6: "sm:col-span-6",
    7: "sm:col-span-7",
    8: "sm:col-span-8",
    9: "sm:col-span-9",
    10: "sm:col-span-10",
    11: "sm:col-span-11",
    12: "sm:col-span-12",
  },
  md: {
    1: "md:col-span-1",
    2: "md:col-span-2",
    3: "md:col-span-3",
    4: "md:col-span-4",
    5: "md:col-span-5",
    6: "md:col-span-6",
    7: "md:col-span-7",
    8: "md:col-span-8",
    9: "md:col-span-9",
    10: "md:col-span-10",
    11: "md:col-span-11",
    12: "md:col-span-12",
  },
  lg: {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
  },
  xl: {
    1: "xl:col-span-1",
    2: "xl:col-span-2",
    3: "xl:col-span-3",
    4: "xl:col-span-4",
    5: "xl:col-span-5",
    6: "xl:col-span-6",
    7: "xl:col-span-7",
    8: "xl:col-span-8",
    9: "xl:col-span-9",
    10: "xl:col-span-10",
    11: "xl:col-span-11",
    12: "xl:col-span-12",
  },
};

export function clampSpan(value: number | undefined): Span | undefined {
  if (value === undefined || !Number.isFinite(value)) return undefined;
  return Math.min(12, Math.max(1, Math.round(value))) as Span;
}

export type NormalizedSpan = Partial<Record<Breakpoint, Span>> & {
  base: Span;
};

/** A plain number stacks on phones and tablets and takes its width from `lg`. */
export function normalizeSpan(
  span: ResponsiveSpan | undefined,
): NormalizedSpan {
  if (span === undefined) return { base: 12 };
  if (typeof span === "number") {
    const n = clampSpan(span);
    return n === undefined || n === 12 ? { base: 12 } : { base: 12, lg: n };
  }
  const out: NormalizedSpan = { base: clampSpan(span.base) ?? 12 };
  for (const bp of BREAKPOINTS) {
    if (bp === "base") continue;
    const n = clampSpan(span[bp]);
    if (n !== undefined) out[bp] = n;
  }
  return out;
}

/** The span in effect at a breakpoint, inherited from the next smaller one. */
export function spanAt(span: ResponsiveSpan | undefined, bp: Breakpoint): Span {
  const normal = normalizeSpan(span);
  let current = normal.base;
  for (const key of BREAKPOINTS) {
    const n = normal[key];
    if (n !== undefined) current = n;
    if (key === bp) break;
  }
  return current;
}

export function spanClasses(span: ResponsiveSpan | undefined): string {
  const normal = normalizeSpan(span);
  return BREAKPOINTS.flatMap((bp) => {
    const n = normal[bp];
    return n === undefined ? [] : [SPAN_CLASS[bp][n] as string];
  }).join(" ");
}

const KPI_CLASS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 min-[30rem]:grid-cols-2",
  3: "grid-cols-1 min-[30rem]:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-1 min-[30rem]:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 min-[30rem]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5",
};

/** Grid classes for a KPI row; counts above `max` wrap, in threes when they divide evenly. */
export function kpiColumns(count: number, max = 4): string {
  const cap = Math.min(5, Math.max(1, Math.round(max)));
  const n = Math.max(1, Math.round(count));
  let cols = Math.min(n, cap);
  if (n > cap && n % 3 === 0 && cap >= 3) cols = 3;
  return KPI_CLASS[cols] as string;
}

export type WidgetStatus = "loading" | "error" | "empty" | "ready";

export type WidgetDecision = {
  kind: "loading" | "error" | "empty" | "no-results" | "content";
  stale: boolean;
};

export function resolveWidgetState(input: {
  loading?: boolean;
  failed?: boolean;
  count?: number;
  hasData?: boolean;
  filtered?: boolean;
}): WidgetDecision {
  const count = input.count ?? (input.hasData ? 1 : 0);
  return resolveViewState({
    loading: input.loading,
    failed: input.failed,
    count,
    filtered: input.filtered,
  });
}

/** Maps a widget `status` prop, with optional `stale`, onto a decision. */
export function widgetFromStatus(
  status: WidgetStatus | undefined,
  opts: { stale?: boolean; filtered?: boolean } = {},
): WidgetDecision {
  switch (status) {
    case "loading":
      return { kind: "loading", stale: false };
    case "error":
      return { kind: "error", stale: false };
    case "empty":
      return { kind: opts.filtered ? "no-results" : "empty", stale: false };
    default:
      return { kind: "content", stale: Boolean(opts.stale) };
  }
}

export type PageState =
  | "ready"
  | "loading"
  | "error"
  | "forbidden"
  | "feature-off"
  | "not-found";

export type PageDecision = {
  kind: PageState;
  /** Data is on screen but the latest load failed. */
  notice: boolean;
  /** Data is on screen and a reload is in flight. */
  refreshing: boolean;
};

export function resolvePageState(input: {
  state?: PageState;
  loading?: boolean;
  failed?: boolean;
  hasAnyData?: boolean;
}): PageDecision {
  const state = input.state ?? "ready";
  if (state === "forbidden" || state === "feature-off" || state === "not-found")
    return { kind: state, notice: false, refreshing: false };
  const failed = Boolean(input.failed) || state === "error";
  const loading = Boolean(input.loading) || state === "loading";
  if (failed)
    return input.hasAnyData
      ? { kind: "ready", notice: true, refreshing: false }
      : { kind: "error", notice: false, refreshing: false };
  if (loading)
    return input.hasAnyData
      ? { kind: "ready", notice: false, refreshing: true }
      : { kind: "loading", notice: false, refreshing: false };
  return { kind: "ready", notice: false, refreshing: false };
}

export type FilledRow = { spans: Span[]; sum: number; gap: number };

/** Simulates 12-column wrapping at a breakpoint; a row with `gap` above zero leaves empty columns. */
export function rowFill(
  spans: readonly (ResponsiveSpan | undefined)[],
  bp: Breakpoint = "lg",
): FilledRow[] {
  const rows: FilledRow[] = [];
  let current: Span[] = [];
  let sum = 0;
  const flush = () => {
    if (current.length) rows.push({ spans: current, sum, gap: 12 - sum });
    current = [];
    sum = 0;
  };
  for (const item of spans) {
    const n = spanAt(item, bp);
    if (sum + n > 12) flush();
    current.push(n);
    sum += n;
  }
  flush();
  return rows;
}

/** Rows that end short of 12 columns, except the last row, which may be partial on purpose. */
export function gapRows(
  spans: readonly (ResponsiveSpan | undefined)[],
  bp: Breakpoint = "lg",
): FilledRow[] {
  return rowFill(spans, bp)
    .slice(0, -1)
    .filter((row) => row.gap > 0);
}

export function skeletonRows(
  spans: readonly (ResponsiveSpan | undefined)[],
): ResponsiveSpan[][] {
  const rows: ResponsiveSpan[][] = [];
  let current: ResponsiveSpan[] = [];
  let sum = 0;
  for (const item of spans) {
    const n = spanAt(item, "lg");
    if (sum + n > 12 && current.length) {
      rows.push(current);
      current = [];
      sum = 0;
    }
    current.push(item ?? 12);
    sum += n;
  }
  if (current.length) rows.push(current);
  return rows;
}

export const DEFAULT_STALE_MS = 5 * 60_000;

export function staleness(
  updatedAt: Date | number | null | undefined,
  now: number,
  maxAgeMs = DEFAULT_STALE_MS,
): "live" | "stale" {
  if (updatedAt == null) return "stale";
  const at = new Date(updatedAt).getTime();
  if (!Number.isFinite(at)) return "stale";
  return now - at > maxAgeMs ? "stale" : "live";
}

export type SectionIndexMode = boolean | "auto";

export function showSectionIndex(
  mode: SectionIndexMode | undefined,
  sectionCount: number,
): boolean {
  const m = mode ?? "auto";
  if (sectionCount < 2) return false;
  return m === "auto" ? sectionCount >= 4 : m;
}

export function refreshAnnouncement(
  was: boolean,
  now: boolean,
  failed?: boolean,
): string {
  if (!was || now) return "";
  return failed ? "Could not refresh" : "Updated just now";
}
