export type QuerySelection =
  | { mode: "ids"; ids: readonly string[] }
  | { mode: "allMatching"; excluded: readonly string[] };

export const EMPTY_SELECTION: QuerySelection = { mode: "ids", ids: [] };

const without = (list: readonly string[], drop: ReadonlySet<string>) =>
  list.filter((id) => !drop.has(id));
const union = (list: readonly string[], add: readonly string[]) => [
  ...list,
  ...add.filter((id) => !list.includes(id)),
];

export function isSelected(sel: QuerySelection, id: string): boolean {
  return sel.mode === "ids" ? sel.ids.includes(id) : !sel.excluded.includes(id);
}

export function selectionCount(sel: QuerySelection, total: number): number {
  return sel.mode === "ids"
    ? sel.ids.length
    : Math.max(0, total - sel.excluded.length);
}

export function toggleId(sel: QuerySelection, id: string): QuerySelection {
  if (sel.mode === "ids") {
    return {
      mode: "ids",
      ids: sel.ids.includes(id)
        ? sel.ids.filter((x) => x !== id)
        : [...sel.ids, id],
    };
  }
  return {
    mode: "allMatching",
    excluded: sel.excluded.includes(id)
      ? sel.excluded.filter((x) => x !== id)
      : [...sel.excluded, id],
  };
}

export function setPage(
  sel: QuerySelection,
  pageIds: readonly string[],
  checked: boolean,
): QuerySelection {
  const page = new Set(pageIds);
  if (sel.mode === "ids") {
    return {
      mode: "ids",
      ids: checked ? union(sel.ids, pageIds) : without(sel.ids, page),
    };
  }
  return {
    mode: "allMatching",
    excluded: checked
      ? without(sel.excluded, page)
      : union(sel.excluded, pageIds),
  };
}

export function selectAllMatching(): QuerySelection {
  return { mode: "allMatching", excluded: [] };
}

export function pageCheckState(
  sel: QuerySelection,
  pageIds: readonly string[],
): boolean | "indeterminate" {
  if (pageIds.length === 0) return false;
  const n = pageIds.filter((id) => isSelected(sel, id)).length;
  return n === 0 ? false : n === pageIds.length ? true : "indeterminate";
}

export type SelectionBanner =
  | { kind: "none" }
  /** Whole page ticked and more rows match: offer "select all N". */
  | { kind: "offer"; pageCount: number; total: number }
  /** Query-wide selection is active. */
  | { kind: "all"; count: number; excluded: number };

export function selectionBanner(
  sel: QuerySelection,
  pageIds: readonly string[],
  total: number,
): SelectionBanner {
  if (sel.mode === "allMatching") {
    return {
      kind: "all",
      count: selectionCount(sel, total),
      excluded: sel.excluded.length,
    };
  }
  if (
    pageIds.length > 0 &&
    total > pageIds.length &&
    pageCheckState(sel, pageIds) === true
  ) {
    return { kind: "offer", pageCount: pageIds.length, total };
  }
  return { kind: "none" };
}

export type ToggleMods = {
  /** Shift held: apply `checked` to every row between the anchor and this one. */
  range?: boolean;
  /** Ctrl or Cmd held: with `range`, keeps the selection outside the range; without it, replaces it. */
  extend?: boolean;
};

// Unselectable ids are never touched; a missing anchor acts as a plain click.
export function applyRangeSelection(
  orderedIds: readonly string[],
  current: ReadonlySet<string>,
  anchor: string | null | undefined,
  id: string,
  checked: boolean,
  mods: ToggleMods = {},
  isSelectable: (id: string) => boolean = () => true,
): Set<string> {
  const a = anchor ? orderedIds.indexOf(anchor) : -1;
  const b = orderedIds.indexOf(id);
  if (!mods.range || a < 0 || b < 0) {
    const next = new Set(current);
    if (checked) next.add(id);
    else next.delete(id);
    return next;
  }
  const [from, to] = a < b ? [a, b] : [b, a];
  const span = orderedIds.slice(from, to + 1).filter(isSelectable);
  const next = mods.extend || !checked ? new Set(current) : new Set<string>();
  for (const rid of span) {
    if (checked) next.add(rid);
    else next.delete(rid);
  }
  return next;
}

// A shift click keeps the anchor, so repeated shift clicks extend from one row.
export function nextAnchor(
  anchor: string | null | undefined,
  id: string,
  mods: ToggleMods,
  orderedIds: readonly string[],
): string {
  return mods.range && anchor && orderedIds.includes(anchor) ? anchor : id;
}

export function modifierClickSelection(
  orderedIds: readonly string[],
  current: ReadonlySet<string>,
  anchor: string | null | undefined,
  id: string,
  mods: ToggleMods,
  isSelectable: (id: string) => boolean = () => true,
): Set<string> | null {
  if (!mods.range && !mods.extend) return null;
  const checked = mods.range ? true : !current.has(id);
  return applyRangeSelection(
    orderedIds,
    current,
    anchor,
    id,
    checked,
    mods,
    isSelectable,
  );
}

export type ClickMods = {
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
};

export function modsOf(event: ClickMods): ToggleMods {
  return { range: event.shiftKey, extend: event.ctrlKey || event.metaKey };
}
