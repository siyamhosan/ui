import type { SortOption } from "@/registry/bases/radix/components/sort-control-logic";

import {
  columnHeaderLabel,
  columnSortKey,
  type TableColumn,
} from "@/registry/bases/radix/components/table-columns";

export type MobileRole =
  | "title"
  | "subtitle"
  | "badge"
  | "meta"
  | "trailing"
  | "hidden";

export type CardColumn = {
  key: string;
  mobile?: MobileRole;
  hideBelow?: "sm" | "md";
};

export type CardPlan<C extends CardColumn> = {
  title: C;
  subtitle?: C;
  badge?: C;
  trailing?: C;
  meta: C[];
  dropped: C[];
  warnings: string[];
};

/** Works out where each column goes on a card; unlabelled columns become meta rather than vanishing. */
export function planCard<C extends CardColumn>(
  columns: readonly C[],
): CardPlan<C> {
  const dropped: C[] = [];
  const warnings: string[] = [];
  const visible: C[] = [];
  for (const column of columns) {
    if (column.mobile === "hidden") dropped.push(column);
    else if (column.hideBelow && !column.mobile) {
      dropped.push(column);
      warnings.push(
        `Column "${column.key}" has hideBelow and no mobile role, so cards leave it out.`,
      );
    } else visible.push(column);
  }
  const first = visible[0];
  if (!first) {
    throw new Error("Every column is hidden on cards; give one a mobile role.");
  }

  const used = new Set<C>();
  const take = (role: MobileRole): C | undefined => {
    const found = visible.find((c) => c.mobile === role && !used.has(c));
    if (found) used.add(found);
    return found;
  };

  const titles = visible.filter((c) => c.mobile === "title");
  let title = take("title");
  let subtitle: C | undefined;
  const second = titles[1];
  if (title && second) {
    warnings.push(
      `Columns "${title.key}" and "${second.key}" are both titles; the second is shown as the subtitle.`,
    );
    subtitle = second;
    used.add(second);
  }
  if (!title) {
    title = visible.find((c) => !c.mobile) ?? first;
    used.add(title);
  }
  if (!subtitle) subtitle = take("subtitle");
  const badge = take("badge");
  const trailing = take("trailing");
  const meta = visible.filter((c) => !used.has(c));
  return { title, subtitle, badge, trailing, meta, dropped, warnings };
}

const capitalize = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

export function sortOptionsFrom<T extends Record<string, unknown>>(
  columns: readonly TableColumn<T>[],
): SortOption[] {
  const options: SortOption[] = [];
  for (const column of columns) {
    const value = columnSortKey(column);
    if (value === null) continue;
    const header = columnHeaderLabel(column);
    options.push({
      value,
      label:
        typeof header === "string" || typeof header === "number"
          ? String(header)
          : capitalize(column.key),
      kind: column.numeric || column.align === "end" ? "number" : "text",
    });
  }
  return options;
}

const QUERY_WIDTH = { sm: 640, md: 768, lg: 1024 } as const;

export type Breakpoint = keyof typeof QUERY_WIDTH;

export function breakpointQuery(breakpoint: Breakpoint): string {
  return `(min-width: ${QUERY_WIDTH[breakpoint] ?? QUERY_WIDTH.md}px)`;
}

export function pickView({
  view = "auto",
  wide,
}: {
  view?: "auto" | "table" | "cards";
  wide: boolean;
}): "table" | "cards" {
  if (view !== "auto") return view;
  return wide ? "table" : "cards";
}

export function cardAriaLabel(
  title: string | undefined,
  subtitle?: string,
): string | undefined {
  const main = title?.trim();
  if (!main) return undefined;
  const sub = subtitle?.trim();
  return sub ? `${main}, ${sub}` : main;
}

export function textOf(node: unknown): string | undefined {
  return typeof node === "string" || typeof node === "number"
    ? String(node)
    : undefined;
}
