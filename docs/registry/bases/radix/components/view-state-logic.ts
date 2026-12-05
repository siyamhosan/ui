/** Which rung of the loading / error / empty / content ladder to show. */
export type ViewStateKind =
  | "loading"
  | "error"
  | "no-results"
  | "empty"
  | "content";

export type ViewStateInput = {
  /** First load with nothing to show yet. */
  loading?: boolean;
  /** A load failed. */
  failed?: boolean;
  /** Rows / items currently available to render. */
  count: number;
  /** Filters or search are narrowing the list and can be cleared. */
  filtered?: boolean;
};

export type ViewStateDecision = {
  kind: ViewStateKind;
  /** Content is on screen but the latest refresh failed: show a banner, keep the data. */
  stale: boolean;
};

export function resolveViewState({
  loading,
  failed,
  count,
  filtered,
}: ViewStateInput): ViewStateDecision {
  if (count > 0) return { kind: "content", stale: Boolean(failed) };
  if (loading) return { kind: "loading", stale: false };
  if (failed) return { kind: "error", stale: false };
  return { kind: filtered ? "no-results" : "empty", stale: false };
}

export function viewStateAnnouncement(
  decision: ViewStateDecision,
  label: string,
  fetching = false,
): string {
  switch (decision.kind) {
    case "loading":
      return `Loading ${label}`;
    case "error":
      return `Could not load ${label}`;
    case "no-results":
      return `No ${label} match your filters`;
    case "empty":
      return `No ${label}`;
    case "content":
      if (decision.stale) return `Could not refresh ${label}`;
      return fetching ? `Updating ${label}` : "";
  }
}

export const SKELETON_VARIANTS = [
  "list",
  "table",
  "cards",
  "page",
  "form",
  "video",
] as const;
export type SkeletonVariant = (typeof SKELETON_VARIANTS)[number];

export function isSkeletonVariant(v: unknown): v is SkeletonVariant {
  return (SKELETON_VARIANTS as readonly unknown[]).includes(v);
}
