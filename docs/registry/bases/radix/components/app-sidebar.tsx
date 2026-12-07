"use client";

import {
  ChevronDownIcon,
  MenuIcon,
  PanelLeftIcon,
  SearchIcon,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  badgeLabel,
  countItems,
  filterGroups,
  formatCount,
  type NavGroup,
  type NavItem,
  nextCollapsed,
  readPersisted,
  sumCounts,
} from "@/registry/bases/radix/components/app-sidebar-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { useIsMobile } from "@/registry/bases/radix/hooks/use-mobile";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type {
  NavGroup,
  NavItem,
} from "@/registry/bases/radix/components/app-sidebar-logic";

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const BADGE_TONE = {
  default: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-white",
  muted: "bg-muted text-muted-foreground",
} as const;

const DOT_TONE = {
  default: "bg-primary",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground",
} as const;

export type NavLinkProps = {
  item: NavItem;
  className: string;
  "aria-current"?: "page";
  onClick?: () => void;
  children: ReactNode;
};

export type AppSidebarProps = {
  /** Leave undefined while loading to show skeleton rows. */
  groups?: NavGroup[];
  /** Id of the active item; use `isActive` instead when your router owns matching. */
  activeId?: string;
  isActive?: (item: NavItem) => boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  defaultCollapsed?: boolean;
  /** Remembers the collapsed state in localStorage under this key. */
  persistKey?: string;
  /** Adds a filter field above the groups. */
  filter?: boolean | { placeholder?: string; emptyText?: string };
  header?: ReactNode;
  footer?: ReactNode;
  /** Renders a link with your router. Apply `className` and `aria-current` to the element. */
  renderLink?: (props: NavLinkProps) => ReactNode;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  "aria-label"?: string;
  className?: string;
};

function defaultLink({ item, children, ...rest }: NavLinkProps) {
  return (
    <a href={item.href} {...rest}>
      {children}
    </a>
  );
}

function ItemBadge({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const count = collapsed ? sumCounts(item) : (item.count ?? 0);
  const tone = item.badgeTone ?? "default";
  const text = formatCount(count);
  if (text && !collapsed) {
    return (
      <>
        <span
          aria-hidden
          data-slot="app-sidebar-badge"
          className={cn(
            "ms-auto min-w-5 rounded-full px-1.5 text-center text-[0.6875rem] leading-5 font-medium tabular-nums",
            BADGE_TONE[tone],
          )}
        >
          {text}
        </span>
        <span className="sr-only">({text})</span>
      </>
    );
  }
  if (text || item.dot) {
    return (
      <>
        <span
          aria-hidden
          data-slot="app-sidebar-dot"
          className={cn(
            "size-2 shrink-0 rounded-full",
            DOT_TONE[tone],
            collapsed ? "absolute top-1.5 right-1.5" : "ms-auto",
          )}
        />
        <span className="sr-only">{text ? `(${text})` : "has updates"}</span>
      </>
    );
  }
  return null;
}

function NavEntry({
  item,
  activeOf,
  collapsed,
  touch,
  child,
  renderLink,
  onNavigate,
}: {
  item: NavItem;
  activeOf: (item: NavItem) => boolean;
  collapsed: boolean;
  touch: boolean;
  child?: boolean;
  renderLink: (props: NavLinkProps) => ReactNode;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const active = activeOf(item);
  const reason = typeof item.disabled === "string" ? item.disabled : undefined;
  const className = cn(
    "relative flex items-center gap-2.5 rounded-md px-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
    touch ? "min-h-11" : "min-h-9",
    collapsed && "justify-center px-0",
    active
      ? "bg-accent text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-foreground"
      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
    item.disabled &&
      "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-muted-foreground",
  );
  const body = (
    <>
      {Icon ? (
        <Icon aria-hidden className="size-4 shrink-0" />
      ) : collapsed ? (
        <span
          aria-hidden
          className="grid size-6 place-items-center rounded-sm border border-edge text-xs uppercase"
        >
          {item.label.charAt(0)}
        </span>
      ) : null}
      <span className={cn("min-w-0 truncate", collapsed && "sr-only")}>
        {item.label}
      </span>
      {reason ? <span className="sr-only">, unavailable: {reason}</span> : null}
      <ItemBadge item={item} collapsed={collapsed} />
    </>
  );
  const node = item.disabled ? (
    <span aria-disabled="true" className={className}>
      {body}
    </span>
  ) : (
    renderLink({
      item,
      className,
      "aria-current": active ? "page" : undefined,
      onClick: onNavigate,
      children: body,
    })
  );
  const tip =
    reason ?? (collapsed ? badgeLabel(item.label, sumCounts(item)) : "");
  return (
    <li data-slot="app-sidebar-item" data-child={child || undefined}>
      <Hint content={tip} side="right" disabled={!reason && !collapsed}>
        <span className="block">{node}</span>
      </Hint>
      {!collapsed && item.children?.length ? (
        <ul className="mt-0.5 ml-4 grid gap-0.5 border-l border-edge pl-1.5">
          {item.children.map((c) => (
            <NavEntry
              key={c.id}
              item={c}
              child
              activeOf={activeOf}
              collapsed={false}
              touch={touch}
              renderLink={renderLink}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SidebarBody({
  groups,
  collapsed,
  touch,
  filter,
  activeOf,
  renderLink,
  onNavigate,
  onExpand,
  label,
}: {
  groups?: NavGroup[];
  collapsed: boolean;
  touch: boolean;
  filter: AppSidebarProps["filter"];
  activeOf: (item: NavItem) => boolean;
  renderLink: (props: NavLinkProps) => ReactNode;
  onNavigate?: () => void;
  onExpand: () => void;
  label: string;
}) {
  const uid = useId();
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const wantsFocus = useRef(false);
  const options = typeof filter === "object" ? filter : {};

  useEffect(() => {
    if (!collapsed && wantsFocus.current) {
      wantsFocus.current = false;
      inputRef.current?.focus();
    }
  }, [collapsed]);

  const active = filter && !collapsed ? query : "";
  const shown = groups ? filterGroups(groups, active) : [];
  const empty = Boolean(groups) && shown.length === 0;

  return (
    <nav
      aria-label={label}
      data-slot="app-sidebar-nav"
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2"
    >
      {filter ? (
        collapsed ? (
          <IconButton
            aria-label="Search navigation"
            icon={<SearchIcon />}
            tooltip
            tooltipSide="right"
            className="mx-auto"
            onClick={() => {
              wantsFocus.current = true;
              onExpand();
            }}
          />
        ) : (
          <div className="relative">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter navigation"
              placeholder={options.placeholder ?? "Filter"}
              className="h-9 pl-8"
            />
            <span aria-live="polite" className="sr-only">
              {query ? `${countItems(shown)} items` : ""}
            </span>
          </div>
        )
      ) : null}
      {!groups ? (
        <div
          role="status"
          aria-label="Loading navigation"
          className="grid gap-1.5"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton
              key={i}
              className={cn("h-8", collapsed && "mx-auto w-8")}
            />
          ))}
        </div>
      ) : empty ? (
        <div className="grid justify-items-start gap-1 px-2 text-sm text-muted-foreground">
          <p>{options.emptyText ?? "No matching items"}</p>
          <Button
            type="button"
            variant="link"
            size="inline"
            onClick={() => setQuery("")}
          >
            Clear filter
          </Button>
        </div>
      ) : (
        shown.map((group) => {
          const headingId = `${uid}-${group.id}`;
          const collapsible = group.collapsible && !collapsed && !active;
          const open = !collapsible || !closed[group.id];
          return (
            <div
              key={group.id}
              data-slot="app-sidebar-group"
              className="grid gap-1"
            >
              {group.label ? (
                <h2
                  id={headingId}
                  className={cn(
                    "px-2.5 text-xs font-medium text-muted-foreground",
                    collapsed && "sr-only",
                  )}
                >
                  {collapsible ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`${headingId}-list`}
                      onClick={() =>
                        setClosed((c) => ({ ...c, [group.id]: open }))
                      }
                      className="flex w-full items-center justify-between rounded-sm py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {group.label}
                      <ChevronDownIcon
                        aria-hidden
                        className={cn(
                          "size-3.5 transition-transform motion-reduce:transition-none",
                          !open && "-rotate-90",
                        )}
                      />
                    </button>
                  ) : (
                    group.label
                  )}
                </h2>
              ) : null}
              <ul
                id={`${headingId}-list`}
                hidden={!open}
                aria-labelledby={group.label ? headingId : undefined}
                className="grid gap-0.5"
              >
                {group.items.map((item) => (
                  <NavEntry
                    key={item.id}
                    item={item}
                    activeOf={activeOf}
                    collapsed={collapsed}
                    touch={touch}
                    renderLink={renderLink}
                    onNavigate={onNavigate}
                  />
                ))}
              </ul>
            </div>
          );
        })
      )}
    </nav>
  );
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

export function AppSidebar({
  groups,
  activeId,
  isActive,
  collapsed: collapsedProp,
  onCollapsedChange,
  defaultCollapsed = false,
  persistKey,
  filter,
  header,
  footer,
  renderLink = defaultLink,
  mobileOpen,
  onMobileOpenChange,
  "aria-label": ariaLabel = "Main navigation",
  className,
}: AppSidebarProps) {
  const isMobile = useIsMobile();
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const [innerOpen, setInnerOpen] = useState(false);
  const collapsed = collapsedProp ?? innerCollapsed;
  const open = mobileOpen ?? innerOpen;

  const setCollapsed = useCallback(
    (value: boolean) => {
      setInnerCollapsed(value);
      onCollapsedChange?.(value);
      if (!persistKey) return;
      try {
        window.localStorage.setItem(persistKey, JSON.stringify(value));
      } catch {
        // Storage can be blocked; the state still works for this visit.
      }
    },
    [onCollapsedChange, persistKey],
  );
  const setOpen = (value: boolean) => {
    setInnerOpen(value);
    onMobileOpenChange?.(value);
  };

  useBeforePaint(() => {
    if (!persistKey) return;
    let stored: boolean | null = null;
    try {
      stored = readPersisted(window.localStorage.getItem(persistKey));
    } catch {
      return;
    }
    if (stored !== null && stored !== (collapsedProp ?? defaultCollapsed)) {
      setInnerCollapsed(stored);
      onCollapsedChange?.(stored);
    }
    // Runs once on mount so the stored state is applied before the first paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistKey]);

  useEffect(() => {
    if (isMobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "[" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTyping(e.target)) return;
      setCollapsed(nextCollapsed(collapsed, "toggle"));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [collapsed, isMobile, setCollapsed]);

  const activeOf = (item: NavItem) =>
    isActive ? isActive(item) : item.id === activeId;

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          data-slot="app-sidebar-sheet"
          className="w-72 max-w-[85vw] gap-0 p-0 sm:max-w-72"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Pages of the app.
          </SheetDescription>
          {header ? <div className="p-2 pr-12">{header}</div> : null}
          <SidebarBody
            groups={groups}
            collapsed={false}
            touch
            filter={filter}
            activeOf={activeOf}
            renderLink={renderLink}
            onNavigate={() => setOpen(false)}
            onExpand={() => {}}
            label={ariaLabel}
          />
          {footer ? (
            <div className="border-t border-edge p-2">{footer}</div>
          ) : null}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      data-slot="app-sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-edge bg-surface transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        collapsed ? "w-14" : "w-[220px]",
        className,
      )}
    >
      {header ? (
        <div className={cn("p-2", collapsed && "grid justify-items-center")}>
          {header}
        </div>
      ) : null}
      <SidebarBody
        groups={groups}
        collapsed={collapsed}
        touch={false}
        filter={filter}
        activeOf={activeOf}
        renderLink={renderLink}
        onExpand={() => setCollapsed(false)}
        label={ariaLabel}
      />
      <div
        className={cn(
          "flex items-center gap-2 border-t border-edge p-2",
          collapsed ? "flex-col" : "justify-between",
        )}
      >
        {footer ? <div className="min-w-0 flex-1">{footer}</div> : null}
        <IconButton
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-keyshortcuts="["
          icon={<PanelLeftIcon />}
          tooltip
          tooltipSide="right"
          onClick={() => setCollapsed(nextCollapsed(collapsed, "toggle"))}
        />
      </div>
    </div>
  );
}

export function AppSidebarTrigger({
  className,
  "aria-label": ariaLabel = "Open navigation",
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-haspopup="dialog"
      aria-label={ariaLabel}
      data-slot="app-sidebar-trigger"
      className={cn("md:hidden", className)}
      {...props}
    >
      <MenuIcon aria-hidden />
    </Button>
  );
}

export function SkipToContent({
  href = "#main-content",
  children = "Skip to content",
}: {
  href?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={href}
      data-slot="skip-to-content"
      className="sr-only rounded-md bg-surface px-3 py-2 text-sm font-medium shadow-[var(--depth-lg)] ring-2 ring-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60]"
    >
      {children}
    </a>
  );
}
