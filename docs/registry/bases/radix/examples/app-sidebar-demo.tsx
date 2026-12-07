"use client";

import {
  FolderIcon,
  InboxIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";

import {
  AppSidebar,
  AppSidebarTrigger,
  type NavGroup,
} from "@/registry/bases/radix/components/app-sidebar";

const GROUPS: NavGroup[] = [
  {
    id: "workspace",
    items: [
      {
        id: "overview",
        label: "Overview",
        href: "#",
        icon: LayoutDashboardIcon,
      },
      {
        id: "projects",
        label: "Projects",
        href: "#",
        icon: FolderIcon,
        count: 12,
        children: [
          { id: "archived", label: "Archived", href: "#" },
          { id: "templates", label: "Templates", href: "#" },
        ],
      },
      {
        id: "tasks",
        label: "Tasks",
        href: "#",
        icon: ListChecksIcon,
        count: 130,
      },
      { id: "inbox", label: "Inbox", href: "#", icon: InboxIcon, dot: true },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    collapsible: true,
    items: [
      { id: "members", label: "Members", href: "#", icon: UsersIcon },
      {
        id: "billing",
        label: "Billing",
        href: "#",
        icon: ReceiptIcon,
        disabled: "Only owners can manage billing.",
        keywords: ["invoices"],
      },
      { id: "general", label: "General", href: "#", icon: SettingsIcon },
      { id: "security", label: "Security", href: "#" },
      { id: "integrations", label: "Integrations", href: "#" },
    ],
  },
];

export default function AppSidebarDemo() {
  const [active, setActive] = useState("overview");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-[440px] w-full max-w-2xl overflow-hidden rounded-lg border border-edge">
      <AppSidebar
        groups={GROUPS}
        activeId={active}
        filter
        mobileOpen={open}
        onMobileOpenChange={setOpen}
        renderLink={({ item, children, ...props }) => (
          <a
            href={item.href}
            {...props}
            onClick={(e) => {
              e.preventDefault();
              setActive(item.id);
              props.onClick?.();
            }}
          >
            {children}
          </a>
        )}
        header={<p className="px-2 py-1 text-sm font-semibold">Acme</p>}
      />
      <div className="flex-1 p-4">
        <AppSidebarTrigger onClick={() => setOpen(true)} />
        <p className="text-sm text-muted-foreground">
          Page content. Press [ to collapse the rail.
        </p>
      </div>
    </div>
  );
}
