"use client";

import { PermissionedSectionNav } from "@/registry/bases/radix/components/permissioned-section-nav";

const items = [
  { key: "general", label: "General", href: "#general" },
  {
    key: "members",
    label: "Members",
    href: "#members",
    permission: "members.read",
  },
  {
    key: "billing",
    label: "Billing",
    href: "#billing",
    permission: "billing.read",
  },
  {
    key: "audit",
    label: "Audit log",
    href: "#audit",
    permission: "audit.read",
  },
];

const granted = new Set(["members.read"]);
const can = (permission: string) => granted.has(permission);

export default function PermissionedSectionNavDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">
          Denied items are hidden.
        </p>
        <PermissionedSectionNav
          aria-label="Workspace sections"
          items={items}
          can={can}
          activeKey="general"
        />
      </div>
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">
          Denied items are locked with a reason.
        </p>
        <PermissionedSectionNav
          aria-label="Workspace sections, locked"
          items={items}
          can={can}
          denied="lock"
          lockedReason={(permission) => `Ask an admin for ${permission}`}
          activeKey="general"
        />
      </div>
    </div>
  );
}
