import { useCallback, useMemo, useReducer } from "react";

import type {
  ActiveFilter,
  FilterOption,
} from "@/registry/bases/radix/components/filter-bar";

// Any change to query, filters or page size returns to page 1.
// Any change to what the list shows clears the selection, so a bulk action never touches hidden rows.
export type ResourceListState = {
  query: string;
  /** key -> value; an empty value means "no filter" and is never stored. */
  filters: Readonly<Record<string, string>>;
  /** 1-based. */
  page: number;
  pageSize: number;
  /** Ids of selected rows (current page only). */
  selected: ReadonlySet<string>;
};

export type ResourceListAction =
  | { type: "query"; value: string }
  | { type: "filter"; key: string; value: string }
  /** Removes a filter chip; key `QUERY_KEY` clears the search text. */
  | { type: "remove"; key: string }
  | { type: "page"; page: number }
  | { type: "pageSize"; pageSize: number }
  | { type: "select"; ids: ReadonlySet<string> }
  /** Clears query and every filter. */
  | { type: "clear" };

export const QUERY_KEY = "q";

export function createResourceListState(
  init: Partial<ResourceListState> = {},
): ResourceListState {
  return {
    query: "",
    filters: {},
    page: 1,
    pageSize: 25,
    selected: new Set(),
    ...init,
  };
}

export function resourceListReducer(
  state: ResourceListState,
  action: ResourceListAction,
): ResourceListState {
  if (action.type === "select") {
    return { ...state, selected: action.ids };
  }
  const next = reduceView(state, action);
  return next !== state && next.selected.size > 0
    ? { ...next, selected: new Set() }
    : next;
}

function reduceView(
  state: ResourceListState,
  action: Exclude<ResourceListAction, { type: "select" }>,
): ResourceListState {
  switch (action.type) {
    case "query":
      return action.value === state.query
        ? state
        : { ...state, query: action.value, page: 1 };
    case "filter": {
      if ((state.filters[action.key] ?? "") === action.value) return state;
      const { [action.key]: _drop, ...rest } = state.filters;
      return {
        ...state,
        filters: action.value ? { ...rest, [action.key]: action.value } : rest,
        page: 1,
      };
    }
    case "remove":
      return action.key === QUERY_KEY
        ? reduceView(state, { type: "query", value: "" })
        : reduceView(state, {
            type: "filter",
            key: action.key,
            value: "",
          });
    case "page": {
      const page = Math.max(1, Math.floor(action.page) || 1);
      return page === state.page ? state : { ...state, page };
    }
    case "pageSize":
      return action.pageSize === state.pageSize
        ? state
        : { ...state, pageSize: Math.max(1, action.pageSize), page: 1 };
    case "clear":
      return state.query === "" && Object.keys(state.filters).length === 0
        ? state
        : { ...state, query: "", filters: {}, page: 1 };
  }
}

export type FilterDef = {
  key: string;
  label: string;
  /** Maps a raw value to its display label in the chip. */
  options?: readonly FilterOption[];
};

export function toActiveFilters(
  state: ResourceListState,
  defs: readonly FilterDef[],
): ActiveFilter[] {
  const chips: ActiveFilter[] = [];
  if (state.query.trim()) {
    chips.push({ key: QUERY_KEY, label: "Search", value: state.query.trim() });
  }
  for (const def of defs) {
    const value = state.filters[def.key];
    if (!value) continue;
    const shown = def.options?.find((o) => o.value === value)?.label ?? value;
    chips.push({ key: def.key, label: def.label, value: shown });
  }
  return chips;
}

export type ApplyOptions<T> = {
  /** Does `item` match the (trimmed, non-empty) search text? */
  match?: (item: T, query: string) => boolean;
  /** Per-filter predicates keyed like `state.filters`. Unknown keys are ignored. */
  filters?: Readonly<Record<string, (item: T, value: string) => boolean>>;
};

export type ResourcePage<T> = {
  rows: T[];
  /** Matches before paging. */
  total: number;
  pageCount: number;
  /** Clamped to the last page, so deleting the last row never strands you on an empty page. */
  page: number;
};

export function applyResourceList<T>(
  items: readonly T[],
  state: ResourceListState,
  { match, filters }: ApplyOptions<T> = {},
): ResourcePage<T> {
  const query = state.query.trim().toLowerCase();
  const active = Object.entries(state.filters);
  const matched = items.filter((item) => {
    if (query && match && !match(item, query)) return false;
    return active.every(([key, value]) => {
      const predicate = filters?.[key];
      return predicate ? predicate(item, value) : true;
    });
  });
  const pageCount = Math.max(1, Math.ceil(matched.length / state.pageSize));
  const page = Math.min(state.page, pageCount);
  const start = (page - 1) * state.pageSize;
  return {
    rows: matched.slice(start, start + state.pageSize),
    total: matched.length,
    pageCount,
    page,
  };
}

export type PageSelection = boolean | "indeterminate";

export function pageSelection(
  pageIds: readonly string[],
  selected: ReadonlySet<string>,
): PageSelection {
  if (pageIds.length === 0) return false;
  const count = pageIds.filter((id) => selected.has(id)).length;
  return count === 0
    ? false
    : count === pageIds.length
      ? true
      : "indeterminate";
}

export function togglePageSelection(
  pageIds: readonly string[],
  selected: ReadonlySet<string>,
  checked: boolean,
): Set<string> {
  const next = new Set(selected);
  for (const id of pageIds) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return next;
}

export function useResourceListState(init?: Partial<ResourceListState>) {
  const [state, dispatch] = useReducer(
    resourceListReducer,
    init,
    createResourceListState,
  );
  const actions = useMemo(
    () => ({
      setQuery: (value: string) => dispatch({ type: "query", value }),
      setFilter: (key: string, value: string) =>
        dispatch({ type: "filter", key, value }),
      removeFilter: (key: string) => dispatch({ type: "remove", key }),
      setPage: (page: number) => dispatch({ type: "page", page }),
      setPageSize: (pageSize: number) =>
        dispatch({ type: "pageSize", pageSize }),
      setSelected: (ids: ReadonlySet<string>) =>
        dispatch({ type: "select", ids }),
      clear: () => dispatch({ type: "clear" }),
    }),
    [],
  );
  const hasActive =
    state.query.trim() !== "" || Object.keys(state.filters).length > 0;
  const apply = useCallback(
    <T>(items: readonly T[], options?: ApplyOptions<T>) =>
      applyResourceList(items, state, options),
    [state],
  );
  return { state, hasActive, apply, ...actions };
}
