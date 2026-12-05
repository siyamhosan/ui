"use client";

import { useMemo } from "react";

import {
  applyPermissions,
  type DeniedPolicy,
  type PermissionedNavItem,
} from "@/registry/bases/radix/components/permissioned-nav-logic";
import {
  SectionTabsNav,
  type SectionTabsNavProps,
} from "@/registry/bases/radix/components/section-tabs-nav";

export type { PermissionedNavItem } from "@/registry/bases/radix/components/permissioned-nav-logic";

export type PermissionedSectionNavProps = Omit<SectionTabsNavProps, "items"> & {
  /** Items; `permission` is checked with `can`. Items without one are always shown. */
  items: readonly PermissionedNavItem[];
  can: (permission: string) => boolean;
  /** hide (default): denied items vanish. lock: shown disabled with a reason. */
  denied?: DeniedPolicy;
  /** Copy for locked items, e.g. (p) => `Ask an admin for ${p}`. */
  lockedReason?: (permission: string) => string;
};

export function PermissionedSectionNav({
  items,
  can,
  denied,
  lockedReason,
  ...nav
}: PermissionedSectionNavProps) {
  const resolved = useMemo(
    () => applyPermissions(items, can, { denied, lockedReason }),
    [items, can, denied, lockedReason],
  );
  return <SectionTabsNav {...nav} items={resolved} />;
}
