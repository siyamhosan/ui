"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { type ComponentType, type ReactNode, useId } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { formatCount } from "@/registry/bases/radix/components/section-nav-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";

export type SidebarItem = {
  key: string;
  label: string;
  href: string;
  icon?: ComponentType<{ className?: string }>;
  /** Count pill (pending reviews). Shown as text, never colour alone. */
  badge?: number;
  disabled?: boolean;
  disabledReason?: string;
};

export type SidebarGroup = {
  key: string;
  /** Heading; omit for the first, unlabelled group. */
  label?: string;
  items: readonly SidebarItem[];
};

export function SidebarNav({
  groups,
  activeKey,
  collapsed,
  onNavigate,
  "aria-label": ariaLabel,
  className,
}: {
  groups: readonly SidebarGroup[];
  activeKey: string;
  collapsed?: boolean;
  onNavigate?: (key: string) => void;
  "aria-label": string;
  className?: string;
}) {
  const heading = useId();
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="sidebar-nav"
      data-collapsed={collapsed || undefined}
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      {groups.map((group, index) => (
        <div
          key={group.key}
          className={cn(
            "flex min-w-0 flex-col gap-0.5",
            // Headings are hidden in the icon rail; a rule keeps the groups apart.
            collapsed && index > 0 && "border-t border-edge pt-3",
          )}
        >
          {group.label ? (
            <p
              id={`${heading}-${group.key}`}
              className={cn(
                "px-2 pb-1 text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase",
                collapsed && "sr-only",
              )}
            >
              {group.label}
            </p>
          ) : null}
          <ul
            aria-labelledby={
              group.label ? `${heading}-${group.key}` : undefined
            }
            className="flex flex-col gap-0.5"
          >
            {group.items.map((item) => {
              const active = item.key === activeKey;
              const Icon = item.icon;
              const row = cn(
                "flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md px-2 text-sm font-medium transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                collapsed && "justify-center",
                active
                  ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground ring-1 ring-primary/15 [&>svg]:text-primary"
                  : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
                item.disabled &&
                  "cursor-not-allowed opacity-50 hover:bg-transparent",
              );
              const body = (
                <>
                  {Icon ? (
                    <Icon className="size-4 shrink-0" aria-hidden />
                  ) : null}
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      collapsed && "sr-only",
                    )}
                  >
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span
                      className={cn(
                        "rounded-full bg-muted px-1.5 text-[0.6875rem] leading-5 tabular-nums",
                        collapsed && "sr-only",
                      )}
                    >
                      {formatCount(item.badge)}
                    </span>
                  ) : null}
                  {collapsed && item.badge ? (
                    <span className="sr-only">, {formatCount(item.badge)}</span>
                  ) : null}
                </>
              );
              const tip = item.disabled
                ? `${item.label}${item.disabledReason ? `: ${item.disabledReason}` : ""}`
                : item.label;
              const node = item.disabled ? (
                <span aria-disabled="true" className={row}>
                  {body}
                </span>
              ) : (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onNavigate?.(item.key)}
                  className={row}
                >
                  {body}
                </Link>
              );
              return (
                <li key={item.key} className="min-w-0">
                  {collapsed || item.disabled ? (
                    <Hint content={tip} side="right">
                      {node}
                    </Hint>
                  ) : (
                    node
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Topbar({
  start,
  middle,
  end,
  className,
}: {
  start?: ReactNode;
  middle?: ReactNode;
  end?: ReactNode;
  className?: string;
}) {
  return (
    <header
      data-slot="topbar"
      className={cn(
        // Part of the shell (top layer): same plane as the sidebar, no edge of its own.
        "relative z-20 flex h-14 min-w-0 shrink-0 items-center gap-3 bg-sidebar px-3 sm:px-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">{start}</div>
      {/* Side slots keep their width as controls come and go, so the middle never moves. */}
      <div className="flex min-w-0 flex-1 items-center justify-center">
        {middle}
      </div>
      <div className="flex shrink-0 items-center justify-end gap-1">{end}</div>
    </header>
  );
}

export type SidebarSlot =
  | ReactNode
  | ((state: { collapsed: boolean }) => ReactNode);

const fill = (slot: SidebarSlot | undefined, collapsed: boolean) =>
  typeof slot === "function" ? slot({ collapsed }) : slot;

export function AppShell({
  sidebar,
  sidebarHeader,
  sidebarFooter,
  topbar,
  children,
  collapsed,
  hidden,
  animate = true,
  mobileOpen,
  onMobileOpenChange,
  menuLabel = "Open navigation",
  drawerTitle = "Navigation",
  skipLabel = "Skip to content",
  className,
}: {
  sidebar: SidebarSlot;
  /** Branding row at the top of the sidebar, as tall as the top bar so the two line up. */
  sidebarHeader?: SidebarSlot;
  /** Pinned under the scrolling sidebar, desktop only (the size controls live here). */
  sidebarFooter?: SidebarSlot;
  /** A <Topbar />; the menu button is added to its start slot below md. */
  topbar: (menuButton: ReactNode) => ReactNode;
  children: ReactNode;
  /** Icons only (md and up). The drawer below md is always full. */
  collapsed?: boolean;
  /** No sidebar column from md up, so the page uses the full width. */
  hidden?: boolean;
  /** Animate width changes. Off on first paint so a remembered mode does not slide in. */
  animate?: boolean;
  mobileOpen: boolean;
  onMobileOpenChange(open: boolean): void;
  menuLabel?: string;
  drawerTitle?: string;
  skipLabel?: string;
  className?: string;
}) {
  const mainId = useId();
  const menu = (
    <IconButton
      className="md:hidden"
      aria-label={menuLabel}
      tooltip
      icon={<MenuIcon />}
      onClick={() => onMobileOpenChange(true)}
    />
  );
  return (
    <div
      data-slot="app-shell"
      className={cn("flex h-full min-h-0 w-full min-w-0 bg-sidebar", className)}
    >
      <Button
        asChild
        variant="outline"
        size="sm"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
      >
        <a href={`#${mainId}`}>{skipLabel}</a>
      </Button>
      <aside
        data-collapsed={collapsed || undefined}
        data-hidden={hidden || undefined}
        className={cn(
          "hidden shrink-0 flex-col bg-sidebar",
          animate &&
            "transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
          !hidden && "md:flex",
          collapsed ? "w-14" : "w-60",
        )}
      >
        {sidebarHeader ? (
          <div
            data-slot="sidebar-header"
            className={cn(
              "flex h-14 shrink-0 items-center px-4",
              collapsed && "justify-center px-0",
            )}
          >
            {fill(sidebarHeader, Boolean(collapsed))}
          </div>
        ) : null}
        <div
          className={cn(
            // `relative`: an absolutely placed child (sr-only text) belongs to this scroller, not the page.
            "relative min-h-0 flex-1 overflow-y-auto p-2",
            sidebarHeader && "pt-1",
            // A 56px rail has no room for a scrollbar; it still scrolls.
            collapsed && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
        >
          {fill(sidebar, Boolean(collapsed))}
        </div>
        {sidebarFooter ? (
          <div
            data-slot="sidebar-footer"
            className={cn(
              "flex shrink-0 gap-1 p-2",
              collapsed ? "flex-col items-center" : "items-center px-3",
            )}
          >
            {fill(sidebarFooter, Boolean(collapsed))}
          </div>
        ) : null}
      </aside>
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="w-72 max-w-[85vw] gap-0 p-2">
          <SheetHeader className="sr-only">
            <SheetTitle>{drawerTitle}</SheetTitle>
            <SheetDescription>{drawerTitle}</SheetDescription>
          </SheetHeader>
          {sidebarHeader ? (
            // Same height as the top bar: the sheet pads 8px, so pull the row up into it.
            <div className="-mt-2 flex h-14 shrink-0 items-center px-2">
              {fill(sidebarHeader, false)}
            </div>
          ) : null}
          <div className={cn("overflow-y-auto", !sidebarHeader && "pt-8")}>
            {fill(sidebar, false)}
          </div>
        </SheetContent>
      </Sheet>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {topbar(menu)}
        <main
          id={mainId}
          tabIndex={-1}
          data-slot="app-shell-well"
          className="relative min-h-0 flex-1 overflow-y-auto border-t border-edge bg-background p-4 shadow-[var(--depth-well)] outline-none sm:p-6 md:mr-2 md:mb-2 md:rounded-xl md:border"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
