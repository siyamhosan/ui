import type { ComponentType } from "react";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon?: ComponentType<{ className?: string }>;
  count?: number;
  dot?: boolean;
  badgeTone?: "default" | "destructive" | "muted";
  /** `true` turns it off; a string turns it off and says why. */
  disabled?: boolean | string;
  keywords?: string[];
  /** One level of child links. */
  children?: NavItem[];
};

export type NavGroup = {
  id: string;
  label?: string;
  items: NavItem[];
  collapsible?: boolean;
};

export function formatCount(n: number | undefined, cap = 99): string {
  if (n === undefined || !Number.isFinite(n) || n <= 0) return "";
  return n > cap ? `${cap}+` : String(Math.trunc(n));
}

export function badgeLabel(label: string, n: number | undefined): string {
  const text = formatCount(n);
  return text ? `${label}, ${text}` : label;
}

export function sumCounts(item: NavItem): number {
  const own = item.count && item.count > 0 ? item.count : 0;
  return (item.children ?? []).reduce((sum, c) => sum + sumCounts(c), own);
}

const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function matches(item: NavItem, q: string): boolean {
  return [item.label, ...(item.keywords ?? [])].some((t) =>
    fold(t).includes(q),
  );
}

export function filterGroups(groups: NavGroup[], query: string): NavGroup[] {
  const q = fold(query.trim());
  if (!q) return groups;
  const out: NavGroup[] = [];
  for (const group of groups) {
    const items: NavItem[] = [];
    for (const item of group.items) {
      if (matches(item, q)) {
        items.push(item);
        continue;
      }
      const kids = (item.children ?? []).filter((c) => matches(c, q));
      if (kids.length) items.push({ ...item, children: kids });
    }
    if (items.length) out.push({ ...group, items });
  }
  return out;
}

export function countItems(groups: readonly NavGroup[]): number {
  return groups.reduce(
    (sum, g) =>
      sum + g.items.reduce((s, i) => s + 1 + (i.children?.length ?? 0), 0),
    0,
  );
}

function pathOf(href: string): string | null {
  if (!href.startsWith("/")) return null;
  return href.split(/[?#]/)[0] || "/";
}

export function resolveActive(
  groups: readonly NavGroup[],
  pathname: string,
): string | null {
  const path = pathname.split(/[?#]/)[0] || "/";
  let best: { id: string; length: number } | null = null;
  const visit = (item: NavItem) => {
    const href = pathOf(item.href);
    if (href !== null) {
      const hit =
        href === "/"
          ? path === "/"
          : path === href ||
            path === href.replace(/\/$/, "") ||
            path.startsWith(`${href.replace(/\/$/, "")}/`);
      if (hit && (!best || href.length > best.length))
        best = { id: item.id, length: href.length };
    }
    item.children?.forEach(visit);
  };
  groups.forEach((g) => g.items.forEach(visit));
  return (best as { id: string } | null)?.id ?? null;
}

export type CollapseEvent = "toggle" | "collapse" | "expand";

export function nextCollapsed(prev: boolean, event: CollapseEvent): boolean {
  if (event === "collapse") return true;
  if (event === "expand") return false;
  return !prev;
}

export function readPersisted(raw: string | null | undefined): boolean | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return typeof value === "boolean" ? value : null;
  } catch {
    return null;
  }
}
