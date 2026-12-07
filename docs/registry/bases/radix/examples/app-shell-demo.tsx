"use client";

import {
  FolderIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  ReceiptIcon,
  SearchIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";

import type { NavGroup } from "@/registry/bases/radix/components/app-sidebar";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { PageHeader } from "@/registry/bases/radix/components/page-header";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";

const GROUPS: NavGroup[] = [
  {
    id: "main",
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
      },
      { id: "members", label: "Members", href: "#", icon: UsersIcon },
      {
        id: "invoices",
        label: "Invoices",
        href: "#",
        icon: ReceiptIcon,
        count: 3,
      },
      {
        id: "tasks",
        label: "Tasks",
        href: "#",
        icon: ListChecksIcon,
        count: 130,
      },
    ],
  },
];

const TABS = ["Overview", "Activity", "Settings"];

export default function AppShellDemo() {
  const [tab, setTab] = useState("Overview");
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained appName="Acme" defaultCollapsed={false}>
        <AppShell.Sidebar
          groups={GROUPS}
          activeId="projects"
          header={<span className="px-2 text-sm font-semibold">Acme</span>}
        />
        <AppShell.Header
          start={
            <>
              <AppShell.NavTrigger />
              <span className="truncate text-sm font-medium">Projects</span>
            </>
          }
          search={
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search"
                placeholder="Search"
                className="h-9 pl-8"
              />
            </div>
          }
          end={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Account"
            >
              SL
            </Button>
          }
        />
        <AppShell.Subnav>
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                aria-current={t === tab ? "page" : undefined}
                onClick={() => setTab(t)}
                className={cn(
                  "-mb-px border-b-2 px-3 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  t === tab
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </AppShell.Subnav>
        <AppShell.Main routeKey={tab} title={tab}>
          <div className="grid gap-4 lg:gap-6">
            <PageHeader
              title={tab}
              description="Spring Open, a project with 24 tasks."
              primary={{ id: "new", label: "New task" }}
            />
            <SectionCard id="summary" title="Summary">
              <p className="text-sm text-muted-foreground">
                12 tasks open, 9 done, 3 blocked.
              </p>
            </SectionCard>
            <SectionCard id="members" title="Members">
              <p className="text-sm text-muted-foreground">
                Sam Lee, Ana Cruz and 4 others.
              </p>
            </SectionCard>
            <SectionCard id="invoices" title="Invoices">
              <p className="text-sm text-muted-foreground">
                3 invoices waiting for payment.
              </p>
            </SectionCard>
          </div>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
