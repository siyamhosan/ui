import type { SectionNavItem } from "@/registry/bases/radix/components/section-nav-logic";

export type PermissionedNavItem = SectionNavItem & {
  /** Permission the viewer needs. Omit for items everyone may see. */
  permission?: string;
};

export type DeniedPolicy = "hide" | "lock";

export function applyPermissions(
  items: readonly PermissionedNavItem[],
  can: (permission: string) => boolean,
  {
    denied = "hide",
    lockedReason = (permission: string) => `Requires ${permission}`,
  }: {
    denied?: DeniedPolicy;
    lockedReason?: (permission: string) => string;
  } = {},
): SectionNavItem[] {
  return items.map(({ permission, ...item }) => {
    if (!permission || can(permission)) return item;
    if (denied === "hide") return { ...item, hidden: true };
    return {
      ...item,
      disabled: true,
      disabledReason: item.disabledReason ?? lockedReason(permission),
    };
  });
}

export function reachableKey(
  items: readonly SectionNavItem[],
  activeKey: string,
): string | undefined {
  const ok = items.filter((i) => !i.hidden && !i.disabled);
  return ok.some((i) => i.key === activeKey) ? activeKey : ok[0]?.key;
}
