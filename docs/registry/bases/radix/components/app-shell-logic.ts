export type BarLayer = "action" | "save" | "selection";

export type BarEntry<N = unknown> = {
  id: string;
  layer: BarLayer;
  node: N;
};

export type StoredBar<N = unknown> = BarEntry<N> & { seq: number };

export type BarsState<N = unknown> = {
  bars: StoredBar<N>[];
  next: number;
};

export type BarsAction<N = unknown> =
  | { type: "register"; bar: BarEntry<N> }
  | { type: "unregister"; id: string }
  | { type: "update"; id: string; patch: Partial<Omit<BarEntry<N>, "id">> };

const LAYER_RANK: Record<BarLayer, number> = {
  action: 0,
  save: 1,
  selection: 2,
};

export function initialBars<N = unknown>(): BarsState<N> {
  return { bars: [], next: 0 };
}

/** Bottom edge first: action, then save, then selection; the newest bar of a layer sits on top. */
export function orderBars<N>(bars: readonly StoredBar<N>[]): StoredBar<N>[] {
  const byId = new Map<string, StoredBar<N>>();
  for (const bar of bars) {
    const prev = byId.get(bar.id);
    if (!prev || bar.seq >= prev.seq) byId.set(bar.id, bar);
  }
  return [...byId.values()].sort(
    (a, b) => LAYER_RANK[a.layer] - LAYER_RANK[b.layer] || a.seq - b.seq,
  );
}

export function barsReducer<N>(
  state: BarsState<N>,
  action: BarsAction<N>,
): BarsState<N> {
  switch (action.type) {
    case "register": {
      const rest = state.bars.filter((b) => b.id !== action.bar.id);
      return {
        bars: [...rest, { ...action.bar, seq: state.next }],
        next: state.next + 1,
      };
    }
    case "unregister": {
      if (!state.bars.some((b) => b.id === action.id)) return state;
      return { ...state, bars: state.bars.filter((b) => b.id !== action.id) };
    }
    case "update": {
      if (!state.bars.some((b) => b.id === action.id)) return state;
      return {
        ...state,
        bars: state.bars.map((b) =>
          b.id === action.id ? { ...b, ...action.patch } : b,
        ),
      };
    }
  }
}

export function totalHeight(heights: readonly number[]): number {
  let sum = 0;
  for (const h of heights) {
    if (Number.isFinite(h) && h > 0) sum += h;
  }
  return sum;
}

/** False when the value barely moved, which stops a resize observer from looping on its own writes. */
export function shouldWriteVar(
  prev: number | null | undefined,
  next: number,
): boolean {
  if (!Number.isFinite(next)) return false;
  if (prev === null || prev === undefined) return true;
  return Math.abs(next - prev) >= 0.5;
}

const pathOf = (url: string) => url.split(/[?#]/, 1)[0] ?? "";

/** True only when the path changed; the query and hash are ignored and a first mount never counts. */
export function routeFocusKey(
  prev: string | null | undefined,
  next: string | null | undefined,
): boolean {
  if (prev === null || prev === undefined) return false;
  if (next === null || next === undefined) return false;
  return pathOf(prev) !== pathOf(next);
}

export function announcement(title: string | undefined, appName = ""): string {
  const t = (title ?? "").trim();
  const app = appName.trim();
  if (!t) return app;
  return app ? `${t} - ${app}` : t;
}

/** Alternates a trailing no-break space so an identical message still changes the live region. */
export function freshMessage(prev: string, next: string): string {
  return next !== "" && next === prev ? `${next}\u00a0` : next;
}

export function sidebarWidth(collapsed: boolean, isDesktop: boolean): string {
  if (!isDesktop) return "0px";
  return collapsed ? "3.5rem" : "220px";
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Reads the collapsed flag from a cookie header string; null when missing or unreadable. */
export function parseCollapsedCookie(
  raw: string | null | undefined,
  name: string,
): boolean | null {
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() !== name) continue;
    const value = part.slice(eq + 1).trim();
    if (value === "collapsed") return true;
    if (value === "expanded") return false;
    return null;
  }
  return null;
}

export function serializeCollapsedCookie(
  name: string,
  collapsed: boolean,
): string {
  return `${name}=${collapsed ? "collapsed" : "expanded"}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
}
