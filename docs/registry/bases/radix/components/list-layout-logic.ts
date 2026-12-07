import { stickyTop } from "@/registry/bases/radix/lib/layout-tokens";

export type ListLayoutState =
  | "ready"
  | "loading"
  | "error"
  | "empty"
  | "no-results"
  | "forbidden"
  | "feature-off"
  | "not-found";

export type ListStateInput = {
  forbidden?: boolean;
  featureOff?: boolean;
  notFound?: boolean;
  loading?: boolean;
  error?: string | null;
  count: number;
  filtered?: boolean;
  forceState?: ListLayoutState;
};

export function resolveListState({
  forbidden,
  featureOff,
  notFound,
  loading,
  error,
  count,
  filtered,
  forceState,
}: ListStateInput): { state: ListLayoutState; stale: boolean } {
  if (forceState) return { state: forceState, stale: false };
  if (forbidden) return { state: "forbidden", stale: false };
  if (featureOff) return { state: "feature-off", stale: false };
  if (notFound) return { state: "not-found", stale: false };
  if (count > 0) return { state: "ready", stale: Boolean(error) };
  if (loading) return { state: "loading", stale: false };
  if (error) return { state: "error", stale: false };
  return { state: filtered ? "no-results" : "empty", stale: false };
}

export type ListSections = {
  header: boolean;
  views: boolean;
  toolbar: boolean;
  summary: boolean;
  results: boolean;
  footer: boolean;
};

export function sectionsVisible(state: ListLayoutState): ListSections {
  switch (state) {
    case "forbidden":
    case "feature-off":
    case "not-found":
      return {
        header: true,
        views: false,
        toolbar: false,
        summary: false,
        results: false,
        footer: false,
      };
    case "empty":
      return {
        header: true,
        views: false,
        toolbar: false,
        summary: false,
        results: true,
        footer: false,
      };
    case "error":
      return {
        header: true,
        views: true,
        toolbar: true,
        summary: false,
        results: true,
        footer: false,
      };
    case "loading":
    case "no-results":
      return {
        header: true,
        views: true,
        toolbar: true,
        summary: true,
        results: true,
        footer: false,
      };
    case "ready":
      return {
        header: true,
        views: true,
        toolbar: true,
        summary: true,
        results: true,
        footer: true,
      };
  }
}

export function rangeAnnouncement({
  page,
  pageSize,
  total,
  label,
}: {
  page: number;
  pageSize: number;
  total: number;
  label: string;
}): string {
  if (total <= 0) return `No ${label}`;
  const size = Math.max(1, pageSize);
  const lastPage = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), lastPage);
  const from = (current - 1) * size + 1;
  const to = Math.min(current * size, total);
  const fmt = new Intl.NumberFormat("en-US");
  if (from === 1 && to === total)
    return `Showing all ${fmt.format(total)} ${label}`;
  return `Showing ${fmt.format(from)} to ${fmt.format(to)} of ${fmt.format(total)} ${label}`;
}

const ZERO = new Set(["0px", "0", ""]);

/** The `top` for a region stacked under the toolbar, such as a table header. */
export function stickyOffset(extra = "0px", toolbarHeight?: string): string {
  const parts = [extra, toolbarHeight].filter(
    (p): p is string => p !== undefined && !ZERO.has(p),
  );
  if (parts.length === 0) return stickyTop();
  if (parts.length === 1) return stickyTop(parts[0]);
  return stickyTop(`calc(${parts.join(" + ")})`);
}

export function hasBottomClearance({
  selectedCount,
  hasStickyAction,
}: {
  selectedCount: number;
  hasStickyAction?: boolean;
}): boolean {
  return selectedCount > 0 || Boolean(hasStickyAction);
}

export const PART_ORDER = [
  "header",
  "views",
  "toolbar",
  "summary",
  "results",
  "footer",
  "selection",
] as const;
export type ListPart = (typeof PART_ORDER)[number];

/** Sorts items into the fixed part order; items without a part keep their place after Results. */
export function partOrder<T>(
  items: readonly T[],
  partOf: (item: T) => ListPart | undefined,
): T[] {
  const rank = (item: T) => {
    const part = partOf(item);
    return part === undefined
      ? PART_ORDER.indexOf("results") + 0.5
      : PART_ORDER.indexOf(part);
  };
  return items
    .map((item, index) => ({ item, index, rank: rank(item) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.item);
}

export type ViewInputs = {
  count: number;
  loading: boolean;
  error: string | null;
  filtered: boolean;
};

/** Maps a state onto the inputs `ViewState` derives its rung from. */
export function viewInputs(
  state: ListLayoutState,
  input: { count: number; error?: string | null },
): ViewInputs {
  switch (state) {
    case "loading":
      return { count: 0, loading: true, error: null, filtered: false };
    case "error":
      return {
        count: 0,
        loading: false,
        error: input.error || "Something went wrong.",
        filtered: false,
      };
    case "empty":
      return { count: 0, loading: false, error: null, filtered: false };
    case "no-results":
      return { count: 0, loading: false, error: null, filtered: true };
    default:
      return {
        count: Math.max(1, input.count),
        loading: false,
        error: input.error ?? null,
        filtered: false,
      };
  }
}
