export type HeaderActionLike = {
  id: string;
  hidden?: boolean;
  destructive?: boolean;
};

export function splitActions<T extends HeaderActionLike>(
  actions: readonly T[],
  { isPhone, overflowAfter = 2 }: { isPhone: boolean; overflowAfter?: number },
): { inline: T[]; overflow: T[] } {
  const shown = actions.filter((a) => !a.hidden);
  const safe = shown.filter((a) => !a.destructive);
  const destructive = shown.filter((a) => a.destructive);
  if (isPhone) return { inline: [], overflow: [...safe, ...destructive] };
  const limit = Math.max(0, overflowAfter);
  return {
    inline: safe.slice(0, limit),
    overflow: [...safe.slice(limit), ...destructive],
  };
}

export function pagerAnnouncement(
  index: number,
  total: number,
  noun: string,
): string {
  if (!(total > 0)) return "";
  const position = Math.min(Math.max(Math.trunc(index), 0), total - 1) + 1;
  return `${noun} ${position} of ${total}`;
}

export function metaLine<T>(
  parts: readonly (T | false | null | undefined | "")[],
): T[] {
  return parts.filter(
    (p): p is T => p !== false && p !== null && p !== undefined && p !== "",
  );
}

export function truncateDescription(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  if (/\s/.test(text.charAt(max))) return slice.trimEnd();
  const cut = slice.search(/\s\S*$/);
  return (cut > 0 ? slice.slice(0, cut) : slice).trimEnd();
}
