import type { Option } from "@/registry/bases/radix/components/option-card";

/** One place the user can work in (an organisation, a project, an event...). */
export type WorkspaceOption = {
  id: string;
  label: string;
  description?: string;
  image?: string;
  disabled?: boolean;
};

export function pushRecent(
  recents: readonly string[],
  id: string,
  max = 5,
): string[] {
  return [id, ...recents.filter((r) => r !== id)].slice(0, max);
}

export function toOptions(
  items: readonly WorkspaceOption[],
  {
    recentIds = [],
    recentLabel = "Recent",
    allLabel = "All",
    minForRecents = 6,
    maxRecents = 3,
  }: {
    recentIds?: readonly string[];
    recentLabel?: string;
    allLabel?: string;
    minForRecents?: number;
    maxRecents?: number;
  } = {},
): Option[] {
  const plain = (w: WorkspaceOption, group?: string): Option => ({
    value: w.id,
    label: w.label,
    description: w.description,
    image: w.image,
    avatar: true,
    disabled: w.disabled,
    group,
  });
  const byId = new Map(items.map((w) => [w.id, w]));
  const recents = recentIds
    .map((id) => byId.get(id))
    .filter((w): w is WorkspaceOption => !!w)
    .slice(0, maxRecents);
  if (recents.length === 0 || items.length < minForRecents) {
    return items.map((w) => plain(w));
  }
  const recentSet = new Set(recents.map((w) => w.id));
  return [
    ...recents.map((w) => plain(w, recentLabel)),
    ...items.filter((w) => !recentSet.has(w.id)).map((w) => plain(w, allLabel)),
  ];
}
