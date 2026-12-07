export function sectionIds(id: string) {
  return {
    section: id,
    title: `${id}-title`,
    content: `${id}-content`,
    summary: `${id}-summary`,
  };
}

export function normalizeHash(hash: string): string {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function shouldOpen({
  hash,
  id,
  descendantIds = [],
  hasError = false,
  userOpen = false,
}: {
  hash: string;
  id: string;
  descendantIds?: readonly string[];
  hasError?: boolean;
  userOpen?: boolean;
}): boolean {
  if (userOpen || hasError) return true;
  const target = normalizeHash(hash);
  if (!target) return false;
  return target === id || descendantIds.includes(target);
}

export type OpenEvent =
  | { type: "toggle" }
  | { type: "hash"; matches: boolean }
  | { type: "error"; count: number }
  | { type: "set"; open: boolean };

export function nextOpenState(prev: boolean, event: OpenEvent): boolean {
  switch (event.type) {
    case "toggle":
      return !prev;
    case "hash":
      return prev || event.matches;
    case "error":
      return prev || event.count > 0;
    case "set":
      return event.open;
  }
}

export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function errorCount(fields: readonly { invalid: boolean }[]): number {
  return fields.filter((field) => field.invalid).length;
}

export function errorAnnouncement(title: string, count: number): string {
  return count > 0 ? `Section ${title} has ${pluralize(count, "error")}.` : "";
}
