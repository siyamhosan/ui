export function initials(name: string): string {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .map((w) => Array.from(w).find((c) => /\p{L}|\p{N}/u.test(c)))
    .filter((c): c is string => Boolean(c));
  if (words.length === 0) return "?";
  const letters = words.length === 1 ? [words[0]] : [words[0], words[1]];
  return letters.join("").toUpperCase();
}

export function stackLabel(
  names: readonly string[],
  max: number,
  more = "more",
): string {
  const { shown, hidden } = splitOverflow(names, max);
  const list = shown.join(", ");
  if (hidden === 0) return list;
  return list ? `${list} and ${hidden} ${more}` : `${hidden} ${more}`;
}

export function splitOverflow<T>(
  items: readonly T[],
  max: number,
): { shown: readonly T[]; hidden: number } {
  const limit = Math.max(0, Math.floor(max));
  return {
    shown: items.slice(0, limit),
    hidden: Math.max(0, items.length - limit),
  };
}

const AVATAR_HUES = [
  262, 290, 320, 350, 15, 40, 65, 160, 185, 205, 230,
] as const;

export function avatarHue(name: string): number {
  let h = 2166136261;
  for (const ch of name.trim().toLowerCase()) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return AVATAR_HUES[(h >>> 0) % AVATAR_HUES.length] ?? AVATAR_HUES[0];
}

export function avatarSource(
  image: { src: string | null; thumb: string | null },
  failed: ReadonlySet<string>,
): string | null {
  const thumb = image.thumb?.trim() || null;
  const src = image.src?.trim() || null;
  if (thumb && !failed.has(thumb)) return thumb;
  if (src && !failed.has(src)) return src;
  return null;
}
