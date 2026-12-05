export type SectionNavItem = {
  key: string;
  label: string;
  href: string;
  /** Count pill, e.g. failed deliveries. */
  count?: number;
  /** Colours the count: warning or error. */
  countTone?: "warning" | "error";
  /** Hidden entirely, e.g. no permission. */
  hidden?: boolean;
  /** Visible but not navigable; say why in `disabledReason`. */
  disabled?: boolean;
  disabledReason?: string;
};

export function visibleItems<T extends { hidden?: boolean }>(
  items: readonly T[],
): T[] {
  return items.filter((i) => !i.hidden);
}

export function formatCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}

export function itemAccessibleName(item: SectionNavItem): string {
  return item.count === undefined
    ? item.label
    : `${item.label}, ${formatCount(item.count)}`;
}
