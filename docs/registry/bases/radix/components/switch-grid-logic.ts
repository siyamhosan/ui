export type SwitchGridItem = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

export function toggleItem(
  value: readonly string[],
  item: string,
  on: boolean,
) {
  const has = value.includes(item);
  if (on && !has) return [...value, item];
  if (!on && has) return value.filter((v) => v !== item);
  return [...value];
}

export function effectiveValue(
  items: readonly SwitchGridItem[],
  value: readonly string[],
  emptyMeansAll?: boolean,
): string[] {
  if (emptyMeansAll && value.length === 0)
    return items.filter((i) => !i.disabled).map((i) => i.value);
  return [...value];
}

export function setAllItems(
  items: readonly SwitchGridItem[],
  value: readonly string[],
  on: boolean,
  emptyMeansAll?: boolean,
): string[] {
  const enabled = items.filter((i) => !i.disabled).map((i) => i.value);
  if (emptyMeansAll && on) return [];
  if (on) return [...value, ...enabled.filter((v) => !value.includes(v))];
  return value.filter((v) => !enabled.includes(v));
}

export function normalizeValue(
  items: readonly SwitchGridItem[],
  next: readonly string[],
  emptyMeansAll?: boolean,
): string[] {
  if (!emptyMeansAll) return [...next];
  const enabled = items.filter((i) => !i.disabled).map((i) => i.value);
  return enabled.every((v) => next.includes(v)) ? [] : [...next];
}

export function gridSummary(
  items: readonly SwitchGridItem[],
  value: readonly string[],
  emptyMeansAll?: boolean,
) {
  const shown = effectiveValue(items, value, emptyMeansAll);
  const on = items.filter((i) => shown.includes(i.value)).length;
  return { on, total: items.length, text: `${on} of ${items.length} on` };
}
