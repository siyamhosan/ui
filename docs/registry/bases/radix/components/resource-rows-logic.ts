export type SortOrder = "asc" | "desc";

export type SortState = { value?: string; order?: SortOrder };

export function nextSort(
  current: SortState,
  key: string,
): { value: string; order: SortOrder } {
  const active = current.value === key;
  return {
    value: key,
    order: active && current.order !== "desc" ? "desc" : "asc",
  };
}

// A re-created array with the same items is not a new row set.
export function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

export type LoadState = {
  loading?: boolean;
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export function holdItems<T>(
  items: readonly T[],
  held: readonly T[],
  load: LoadState,
): readonly T[] {
  return items.length === 0 && load.loading && !load.error ? held : items;
}

// Empty results count too, so a stale list is never revived.
export function nextHeld<T>(
  items: readonly T[],
  held: readonly T[],
  load: LoadState,
): readonly T[] {
  const awaiting = items.length === 0 && load.loading && !load.error;
  return awaiting || sameItems(items, held) ? held : items;
}

export function resolveLoad(load: LoadState, rowCount: number): LoadState {
  if (!load.loading || rowCount === 0) return load;
  return { ...load, loading: false, fetching: true };
}

export type PagerPlacement = "top" | "bottom";

export function pagerPlacement(
  pagination: { placement?: PagerPlacement; total: number } | undefined,
): { top: boolean; bottom: boolean } {
  if (!pagination || pagination.total <= 0)
    return { top: false, bottom: false };
  const top = pagination.placement === "top";
  return { top, bottom: !top };
}
