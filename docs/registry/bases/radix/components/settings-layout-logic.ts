import type { ScrollSpyItem } from "@/registry/bases/radix/components/scroll-spy-nav-logic";

import {
  CONTENT_WIDTH,
  type ContentWidth,
} from "@/registry/bases/radix/lib/layout-tokens";

export type SettingsNav = "tabs" | "index" | "both" | "none";

export type SettingsWidth = Extract<
  ContentWidth,
  "narrow" | "form" | "default"
>;

export type SettingsStateKind =
  | "ready"
  | "loading"
  | "error"
  | "forbidden"
  | "feature-off"
  | "not-found";

export type SettingsStateFlags = {
  forbidden?: boolean;
  notFound?: boolean;
  featureOff?: boolean;
  error?: boolean;
  loading?: boolean;
};

export function resolveSettingsState(
  input: SettingsStateFlags,
): SettingsStateKind {
  if (input.forbidden) return "forbidden";
  if (input.notFound) return "not-found";
  if (input.featureOff) return "feature-off";
  if (input.error) return "error";
  if (input.loading) return "loading";
  return "ready";
}

export function resolveNav({
  nav,
  tabs,
  sectionCount,
}: {
  nav?: SettingsNav;
  tabs: boolean;
  sectionCount: number;
}): { tabs: boolean; index: boolean } {
  const hasIndex = sectionCount > 1;
  const wanted: SettingsNav =
    nav ??
    (sectionCount > 3 ? (tabs ? "both" : "index") : tabs ? "tabs" : "none");
  const showTabs = tabs && (wanted === "tabs" || wanted === "both");
  const showIndex = hasIndex && (wanted === "index" || wanted === "both");
  return { tabs: showTabs, index: showIndex };
}

const WIDTH_REM: Record<string, string> = {
  "max-w-xl": "36rem",
  "max-w-3xl": "48rem",
  "max-w-6xl": "72rem",
};

export const INDEX_COLUMN = "11rem";
export const ASIDE_COLUMN = "20rem";

export function widthRem(width: SettingsWidth): string {
  return WIDTH_REM[CONTENT_WIDTH[width]] ?? "48rem";
}

export function layoutColumns({
  index,
  aside,
  width,
}: {
  index: boolean;
  aside: boolean;
  width: SettingsWidth;
}): string {
  const cols: string[] = [];
  if (index) cols.push(INDEX_COLUMN);
  cols.push(`minmax(0,${widthRem(width)})`);
  if (aside) cols.push(ASIDE_COLUMN);
  return cols.join(" ");
}

export function normalizeQuery(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export type SectionMatcher = (
  item: ScrollSpyItem,
  normalizedQuery: string,
) => boolean;

const labelMatcher: SectionMatcher = (item, q) =>
  normalizeQuery(item.label).includes(q);

export function filterSections(
  items: readonly ScrollSpyItem[],
  query: string,
  matcher: SectionMatcher = labelMatcher,
): { items: ScrollSpyItem[]; noMatches: boolean } {
  const q = normalizeQuery(query);
  if (!q) return { items: [...items], noMatches: false };
  const own = items.map((item) => matcher(item, q));
  const result: ScrollSpyItem[] = [];
  let parentMatches = false;
  items.forEach((item, i) => {
    const isParent = (item.level ?? 1) === 1;
    let match = own[i] ?? false;
    if (isParent) {
      parentMatches = match;
      if (!match) {
        for (let j = i + 1; j < items.length && items[j]?.level === 2; j++) {
          if (own[j]) match = true;
        }
      }
    } else if (parentMatches) {
      match = true;
    }
    result.push(match ? item : { ...item, hidden: true });
  });
  return {
    items: result,
    noMatches: result.length > 0 && result.every((i) => i.hidden),
  };
}

export function guardNavigation({
  dirty,
  saving = false,
  guard = true,
}: {
  dirty: boolean;
  saving?: boolean;
  guard?: boolean;
}): "allow" | "confirm" {
  if (saving) return "confirm";
  return guard && dirty ? "confirm" : "allow";
}

export type SaveLike = {
  dirty: boolean;
  dirtyCount?: number;
  saving?: boolean;
  error?: string | null;
  blockers?: readonly unknown[];
  disabledReason?: string;
};

export function saveBarProps<S extends SaveLike>(
  save: S | undefined,
  readOnly: boolean,
): (Omit<S, "blockers"> & { blockers: NonNullable<S["blockers"]> }) | null {
  if (!save || readOnly) return null;
  if (!save.dirty && !save.saving) return null;
  const blockers = (
    save.disabledReason ? [] : (save.blockers ?? [])
  ) as NonNullable<S["blockers"]>;
  return { ...save, blockers };
}

export function mergeSectionStatus(
  sections: readonly ScrollSpyItem[],
  errorsByField: Readonly<Record<string, string | undefined>>,
): { items: ScrollSpyItem[]; errorCount: number; errorSections: number } {
  const counts = new Map<string, number>();
  let errorCount = 0;
  for (const sectionId of Object.values(errorsByField)) {
    if (!sectionId) continue;
    counts.set(sectionId, (counts.get(sectionId) ?? 0) + 1);
    errorCount += 1;
  }
  const items = sections.map((s) =>
    counts.has(s.id) ? { ...s, status: "error" as const } : s,
  );
  return {
    items,
    errorCount,
    errorSections: items.filter((s) => counts.has(s.id)).length,
  };
}
