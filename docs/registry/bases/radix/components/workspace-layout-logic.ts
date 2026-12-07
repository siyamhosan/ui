import {
  arrowTarget,
  ROW_KEYS,
} from "@/registry/bases/radix/components/list-nav-logic";

export const NARROW_BELOW_PX = 640;
export const ASIDE_INLINE_PX = 1280;
export const MIN_DETAIL_PX = 384;
export const LIST_PRESETS_PX = { sm: 320, md: 368, lg: 416 } as const;

export type AsideMode = "inline" | "disclosure" | "off";

export type VisiblePanes = { list: boolean; detail: boolean; aside: boolean };

export function visiblePanes(
  hasSelection: boolean,
  narrow: boolean,
  asideInline: boolean,
): VisiblePanes {
  if (narrow)
    return { list: !hasSelection, detail: hasSelection, aside: false };
  return { list: true, detail: true, aside: asideInline };
}

export function asideMode(
  width: number,
  pref: "auto" | "off" = "auto",
): AsideMode {
  if (pref === "off") return "off";
  return width >= ASIDE_INLINE_PX ? "inline" : "disclosure";
}

export type ListBounds = { min: number; max: number };

export function clampListWidth(
  px: number,
  containerPx: number,
  { min, max }: ListBounds,
): number {
  const room = Math.max(0, containerPx - MIN_DETAIL_PX);
  const upper = Math.max(min, Math.min(max, room));
  return Math.round(Math.min(upper, Math.max(min, px)));
}

const STEP = 16;
const STEP_SHIFT = 64;

export function resizeKey(
  key: string,
  shift: boolean,
  current: number,
  { min, max }: ListBounds,
): number | null {
  const step = shift ? STEP_SHIFT : STEP;
  if (key === "ArrowLeft") return Math.max(min, current - step);
  if (key === "ArrowRight") return Math.min(max, current + step);
  if (key === "Home") return min;
  if (key === "End") return max;
  return null;
}

export function nextSelection(
  ids: readonly string[],
  activeId: string | null,
  key: string,
): string | null {
  return arrowTarget(ids, activeId, key, ROW_KEYS);
}

export function neighbourAfterRemoval(
  ids: readonly string[],
  removed: string,
): string | null {
  const at = ids.indexOf(removed);
  if (at < 0) return null;
  return ids[at + 1] ?? ids[at - 1] ?? null;
}

export type WorkspaceView =
  | "skeleton"
  | "error"
  | "empty"
  | "filtered-empty"
  | "outcome"
  | "ready";

export type WorkspaceStateKind =
  | "ready"
  | "loading"
  | "error"
  | "empty"
  | "forbidden"
  | "feature-off"
  | "not-found";

export function stateToView(
  kind: WorkspaceStateKind,
  hasItems: boolean,
  hasFilters: boolean,
): WorkspaceView {
  if (kind === "loading") return "skeleton";
  if (kind === "error") return "error";
  if (kind === "forbidden" || kind === "feature-off" || kind === "not-found") {
    return "outcome";
  }
  if (kind === "empty") return "empty";
  if (!hasItems) return hasFilters ? "filtered-empty" : "empty";
  return "ready";
}

export const scrollMemory = {
  save(map: Map<string, number>, key: string, top: number): void {
    map.set(key, Math.max(0, top));
  },
  restore(map: Map<string, number>, key: string): number {
    return map.get(key) ?? 0;
  },
};

export function positionAnnouncement(
  singular: string,
  ids: readonly string[],
  id: string | null,
): string {
  const at = id ? ids.indexOf(id) : -1;
  if (at < 0) return "";
  const noun = singular.charAt(0).toUpperCase() + singular.slice(1);
  return `${noun} ${at + 1} of ${ids.length} selected.`;
}

export function singularOf(label: string): string {
  const word = label.trim();
  if (/ies$/i.test(word)) return `${word.slice(0, -3)}y`;
  if (/(ss|us)$/i.test(word)) return word;
  if (/(ss|us|x|z|ch|sh)es$/i.test(word)) return word.slice(0, -2);
  if (/s$/i.test(word)) return word.slice(0, -1);
  return word;
}
