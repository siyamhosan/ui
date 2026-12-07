export const NAV_KEYS: readonly string[] = [
  "ArrowDown",
  "ArrowUp",
  "Home",
  "End",
];

export function filterBySearch<T>(
  items: readonly T[],
  query: string,
  searchText?: (item: T) => string,
): readonly T[] {
  const q = query.trim().toLowerCase();
  if (!q || !searchText) return items;
  return items.filter((item) => searchText(item).toLowerCase().includes(q));
}

export function itemToActivate<T>(
  key: string,
  focusedId: string | null | undefined,
  activeId: string | null | undefined,
  items: readonly T[],
  getId: (item: T) => string,
): T | null {
  if (!NAV_KEYS.includes(key) || !focusedId || focusedId === activeId) {
    return null;
  }
  return items.find((item) => getId(item) === focusedId) ?? null;
}
