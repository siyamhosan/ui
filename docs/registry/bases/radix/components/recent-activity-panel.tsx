"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { EntityAvatar } from "@/registry/bases/radix/components/entity-avatar";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/bases/radix/ui/tabs";

export type RecentItem = {
  id: string;
  label: string;
  /** What it is, e.g. "Invoice", "Comment". Shown as text before the actor. */
  kind?: string;
  href: string;
  /** ISO timestamp. */
  at: string;
  actor?: string;
};

export type RecentTab = {
  id: string;
  label: string;
  items: readonly RecentItem[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Overrides the empty state for this tab. */
  empty?: ReactNode;
};

export function RecentActivityPanel({
  title = "Recent activity",
  tabs,
  viewAllHref,
  viewAllLabel = "View all",
  now,
  className,
}: {
  title?: string;
  tabs: readonly RecentTab[];
  viewAllHref?: string;
  viewAllLabel?: string;
  now?: Date;
  className?: string;
}) {
  const first = tabs[0];
  if (!first) return null;
  return (
    <Tabs defaultValue={first.id} className="gap-0">
      <SectionCard
        data-slot="recent-activity-panel"
        title={title}
        actions={
          viewAllHref ? (
            <Button asChild size="sm" variant="ghost">
              <Link href={viewAllHref}>{viewAllLabel}</Link>
            </Button>
          ) : null
        }
        bodyClassName="grid gap-3 p-4"
        className={className}
      >
        {tabs.length > 1 ? (
          <TabsList variant="line" className="w-full justify-start">
            {tabs.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        ) : null}
        {tabs.map((t) => (
          <TabsContent key={t.id} value={t.id}>
            <ViewState
              label={t.label.toLowerCase()}
              count={t.loading ? 0 : t.items.length}
              loading={t.loading}
              error={t.error}
              onRetry={t.onRetry}
              empty={t.empty}
              skeletonRows={3}
            >
              <ul className="grid divide-y divide-edge">
                {t.items.map((i) => (
                  <li key={i.id}>
                    <Link
                      href={i.href}
                      className={cn(
                        "flex min-w-0 items-start gap-2.5 rounded-md px-1.5 py-2 transition-colors duration-[var(--dur-fast)] outline-none",
                        "hover:bg-[color-mix(in_oklab,var(--primary)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-ring",
                      )}
                    >
                      {i.actor ? (
                        <EntityAvatar
                          name={i.actor}
                          size="sm"
                          className="mt-0.5"
                        />
                      ) : null}
                      <span className="grid min-w-0 flex-1 gap-0.5">
                        <span className="truncate text-sm font-medium">
                          {i.label}
                        </span>
                        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                          {i.kind ? (
                            <span className="shrink-0">{i.kind}</span>
                          ) : null}
                          {i.actor ? (
                            <span className="min-w-0 truncate">
                              {i.kind ? "· " : null}
                              {i.actor}
                            </span>
                          ) : null}
                          <RelativeTime
                            value={i.at}
                            now={now}
                            className="ml-auto shrink-0"
                          />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </ViewState>
          </TabsContent>
        ))}
      </SectionCard>
    </Tabs>
  );
}
