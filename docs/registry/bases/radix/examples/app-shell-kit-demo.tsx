"use client";

import {
  BellIcon,
  CalendarIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";

import {
  AppShell,
  type SidebarGroup,
  SidebarNav,
  Topbar,
} from "@/registry/bases/radix/components/app-shell-kit";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { Switch } from "@/registry/bases/radix/ui/switch";

const groups: SidebarGroup[] = [
  {
    key: "main",
    items: [
      {
        key: "overview",
        label: "Overview",
        href: "#",
        icon: LayoutDashboardIcon,
      },
      {
        key: "events",
        label: "Events",
        href: "#",
        icon: CalendarIcon,
        badge: 3,
      },
      { key: "teams", label: "Teams", href: "#", icon: UsersIcon },
    ],
  },
  {
    key: "admin",
    label: "Admin",
    items: [
      { key: "settings", label: "Settings", href: "#", icon: SettingsIcon },
      {
        key: "billing",
        label: "Billing",
        href: "#",
        icon: CreditCardIcon,
        disabled: true,
        disabledReason: "Owners only",
      },
    ],
  },
];

export default function AppShellKitDemo() {
  const [active, setActive] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex w-full flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={collapsed} onCheckedChange={setCollapsed} />
        Collapsed sidebar
      </label>
      <div className="h-[360px] overflow-hidden rounded-lg border">
        <AppShell
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          sidebarHeader={({ collapsed: rail }) => (
            <span className="truncate font-semibold">
              {rail ? "N" : "Northwind"}
            </span>
          )}
          sidebar={({ collapsed: rail }) => (
            <SidebarNav
              aria-label="Primary"
              groups={groups}
              activeKey={active}
              collapsed={rail}
              onNavigate={(key) => {
                setActive(key);
                setMobileOpen(false);
              }}
            />
          )}
          topbar={(menu) => (
            <Topbar
              start={menu}
              end={
                <IconButton
                  aria-label="Notifications"
                  tooltip
                  icon={<BellIcon />}
                />
              }
            />
          )}
        >
          <h2 className="text-lg font-semibold capitalize">{active}</h2>
          <p className="text-sm text-muted-foreground">
            Page content goes here.
          </p>
        </AppShell>
      </div>
    </div>
  );
}
