import type { ComponentType } from "react";

export type MenuAction = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  /** Runs on select. Ignored when `href` or `children` is set. */
  onSelect?: () => void;
  /** Navigates instead of running `onSelect`; renders a real link (new-tab aware). */
  href?: string;
  destructive?: boolean;
  /** Explains why it is disabled; shown under the label, so it is not hover-only. */
  disabledReason?: string;
  /** Display hint only, e.g. "⌘E". Bind the key yourself. */
  shortcut?: string;
  /** Opens a submenu. Wins over `href` and `onSelect`. */
  children?: readonly MenuAction[];
  /** Makes the item a check item (`"checkbox"`) or one choice of a radio group (`"radio"`). */
  choice?: "checkbox" | "radio";
  checked?: boolean;
};

export type MenuGroupInput =
  | readonly MenuAction[]
  | { label: string; items: readonly MenuAction[] };

export type MenuGroup = { label?: string; items: readonly MenuAction[] };

export type MenuActionKind = "submenu" | "link" | "checkbox" | "radio" | "item";

export function actionKind(a: MenuAction): MenuActionKind {
  if (a.children) return "submenu";
  if (a.href && !a.disabledReason) return "link";
  if (a.choice) return a.choice;
  return "item";
}

export function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//i.test(href) || href.startsWith("mailto:");
}

export function pruneActions(
  actions: readonly MenuAction[],
): readonly MenuAction[] {
  const out: MenuAction[] = [];
  for (const a of actions) {
    if (!a.children) {
      out.push(a);
      continue;
    }
    const children = pruneActions(a.children);
    if (children.length > 0) out.push({ ...a, children });
  }
  return out;
}

export function nonEmptyGroups<T>(
  groups: readonly (readonly T[])[],
): (readonly T[])[] {
  return groups.filter((g) => g.length > 0);
}

export function visibleGroups(groups: readonly MenuGroupInput[]): MenuGroup[] {
  return groups
    .map((g): MenuGroup => {
      const group = Array.isArray(g)
        ? { items: g as readonly MenuAction[] }
        : (g as { label: string; items: readonly MenuAction[] });
      return { ...group, items: pruneActions(group.items) };
    })
    .filter((g) => g.items.length > 0);
}

export function chunkRadios(
  items: readonly MenuAction[],
): (MenuAction | { radios: readonly MenuAction[] })[] {
  const out: (MenuAction | { radios: readonly MenuAction[] })[] = [];
  for (const a of items) {
    const isRadio = actionKind(a) === "radio";
    const last = out[out.length - 1];
    if (isRadio && last && "radios" in last) {
      out[out.length - 1] = { radios: [...last.radios, a] };
    } else if (isRadio) out.push({ radios: [a] });
    else out.push(a);
  }
  return out;
}

export function splitDestructive(
  actions: readonly MenuAction[],
): (readonly MenuAction[])[] {
  return nonEmptyGroups([
    actions.filter((a) => !a.destructive),
    actions.filter((a) => a.destructive),
  ]);
}
