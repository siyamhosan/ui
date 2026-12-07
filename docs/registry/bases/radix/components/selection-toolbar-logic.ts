import type { ComponentType } from "react";

export type SelectionAction = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  onSelect: () => void;
  destructive?: boolean;
  /** `true` disables it; a string also says why. */
  disabled?: boolean | string;
  pending?: boolean;
  /** Placed before the others and kept inline. */
  primary?: boolean;
};

export const ANNOUNCE_DELAY_MS = 300;

const singular = (noun: string) =>
  noun.endsWith("ies") ? `${noun.slice(0, -3)}y` : noun.replace(/s$/, "");

export function selectionLabel({
  count,
  total,
  noun,
  nounSingular,
  allMatching,
}: {
  count: number;
  total?: number;
  noun?: string;
  nounSingular?: string;
  allMatching?: boolean;
}): string {
  if (count <= 0) return "";
  const fmt = new Intl.NumberFormat();
  const name = noun
    ? count === 1
      ? (nounSingular ?? singular(noun))
      : noun
    : "";
  const tail = name ? `${name} ` : "";
  if (allMatching) return `All ${fmt.format(count)} matching ${tail}selected`;
  if (total !== undefined && total > count)
    return `${fmt.format(count)} of ${fmt.format(total)} ${tail}selected`;
  return `${fmt.format(count)} ${tail}selected`;
}

/** Primary actions come first and destructive ones last, so the overflow menu ends with them. */
export function splitActions(
  actions: readonly SelectionAction[],
  maxInline: number,
): { inline: SelectionAction[]; overflow: SelectionAction[] } {
  const rank = (a: SelectionAction) => (a.primary ? 0 : a.destructive ? 2 : 1);
  const ordered = actions
    .map((a, i) => ({ a, i }))
    .sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i)
    .map(({ a }) => a);
  const limit = Math.max(0, maxInline);
  if (ordered.length <= limit) return { inline: ordered, overflow: [] };
  const inline = ordered.filter((a) => a.primary).slice(0, limit);
  for (const a of ordered) {
    if (inline.length >= limit) break;
    if (!a.primary && !a.destructive) inline.push(a);
  }
  const overflow = ordered.filter((a) => !inline.includes(a));
  return { inline, overflow };
}

export function announceSelection(prev: number, next: number): string | null {
  if (next === prev) return null;
  if (next <= 0) return prev > 0 ? "Selection cleared" : null;
  return `${next} selected`;
}

export function shouldAnnounce(prevAt: number | null, now: number): boolean {
  return prevAt === null || now - prevAt >= ANNOUNCE_DELAY_MS;
}

export function shouldClearOnEscape(event: {
  key: string;
  defaultPrevented: boolean;
  targetInEditable: boolean;
  openOverlay: boolean;
}): boolean {
  return (
    event.key === "Escape" &&
    !event.defaultPrevented &&
    !event.targetInEditable &&
    !event.openOverlay
  );
}

export function barOffset(
  heightPx: number,
  { safeArea = false }: { safeArea?: boolean } = {},
): string {
  const px = `${Math.max(0, Math.round(heightPx))}px`;
  return safeArea ? `calc(${px} + env(safe-area-inset-bottom, 0px))` : px;
}
