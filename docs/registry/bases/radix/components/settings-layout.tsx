"use client";

import type { ReactNode } from "react";

import {
  type SectionNavItem,
  SectionTabsNav,
} from "@/registry/bases/radix/components/section-tabs-nav";
import { cn } from "@/registry/bases/radix/lib/utils";

export function SettingsLayout({
  sections,
  activeKey,
  navLabel = "Settings sections",
  onNavigate,
  children,
  className,
}: {
  sections: readonly SectionNavItem[];
  activeKey: string;
  /** Names the nav landmark. */
  navLabel?: string;
  onNavigate?: (key: string) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="settings-layout"
      className={cn(
        "grid min-w-0 gap-4 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8",
        className,
      )}
    >
      <SectionTabsNav
        variant="rail"
        aria-label={navLabel}
        items={sections}
        activeKey={activeKey}
        onNavigate={onNavigate}
        className="lg:sticky lg:top-4 lg:self-start"
      />
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  );
}
