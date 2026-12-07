"use client";

import {
  CompassIcon,
  OctagonAlertIcon,
  PanelRightIcon,
  PowerOffIcon,
} from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import { AppShell } from "@/registry/bases/radix/components/app-shell";
import {
  EmptyState,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import {
  type HeaderAction,
  PageHeader,
  type PageHeaderProps,
  ReadOnlyBadge,
} from "@/registry/bases/radix/components/page-header";
import {
  type ScrollSpyItem,
  ScrollSpyNav,
} from "@/registry/bases/radix/components/scroll-spy-nav";
import {
  type SectionNavItem,
  SectionTabsNav,
} from "@/registry/bases/radix/components/section-tabs-nav";
import {
  filterSections,
  guardNavigation,
  layoutColumns,
  resolveNav,
  resolveSettingsState,
  saveBarProps,
  type SectionMatcher,
  type SettingsNav,
  type SettingsWidth,
} from "@/registry/bases/radix/components/settings-layout-logic";
import {
  type BarBlocker,
  UnsavedBar,
} from "@/registry/bases/radix/components/unsaved-bar";
import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import {
  LAYOUT_VARS,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { SettingsNav, SettingsWidth };

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const STICKY_GAP = "1rem";

export type SettingsSave = {
  dirty: boolean;
  dirtyCount?: number;
  saving?: boolean;
  error?: string | null;
  blockers?: BarBlocker[];
  /** Blocks Save and says why; replaces the blockers list. */
  disabledReason?: string;
  onSave(): void;
  onDiscard(): void;
  /** Warns before leaving with unsaved changes. Defaults to true. */
  guard?: boolean;
};

export type SettingsState =
  | { kind: "ready" }
  | { kind: "loading" }
  | { kind: "error"; message?: string; onRetry(): void }
  | { kind: "forbidden"; requirement?: string; onRequest?(): void }
  | {
      kind: "feature-off";
      title: string;
      description?: ReactNode;
      action?: HeaderAction;
    }
  | { kind: "not-found"; backHref: string };

export type SettingsContext = {
  readOnly: boolean;
  query: string;
  /** True when the section is filtered out by the index search. */
  isHidden: (sectionId: string) => boolean;
};

const Ctx = createContext<SettingsContext>({
  readOnly: false,
  query: "",
  isHidden: () => false,
});

/** Reads the read-only flag and the index search from inside the layout. */
export function useSettingsLayout(): SettingsContext {
  return useContext(Ctx);
}

export type SettingsLayoutProps = {
  header: PageHeaderProps;
  /** Which section navigation shows. Defaults to the index when there are more than three sections. */
  nav?: SettingsNav;
  /** Cross-page links, shown as a tab strip. */
  tabs?: { items: SectionNavItem[]; activeKey: string; label?: string };
  /** In-page index; ids must match the ids of the `SectionCard`s. */
  sections?: ScrollSpyItem[];
  /** Adds a filter input above the index for very long forms. Pass a function as children to hide sections. */
  indexSearch?: boolean;
  /** Overrides how the search matches a section; the label by default. */
  matchSection?: SectionMatcher;
  width?: SettingsWidth;
  state?: SettingsState;
  /** Disables the fields and shows a banner; `reason` replaces the banner text. */
  readOnly?: boolean | { reason: ReactNode };
  /** Leave out for pages whose controls save immediately. */
  save?: SettingsSave;
  /** Names the aside landmark and the phone toggle. */
  asideLabel?: string;
  /** On a phone, opens the aside in a sheet from a chip that stays above the save bar. Defaults to true. */
  asideCollapsibleOnPhone?: boolean;
  /** Replaces the loading skeleton. */
  skeleton?: ReactNode;
  /** Sticky preview, status or help column from `xl` up. */
  aside?: ReactNode;
  /** Strip under the header, for warnings. */
  banner?: ReactNode;
  className?: string;
  children: ReactNode | ((ctx: SettingsContext) => ReactNode);
};

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let node = el?.parentElement; node; node = node.parentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
  }
  return null;
}

function useStickyMetrics() {
  const probe = useRef<HTMLDivElement>(null);
  const scrollRoot = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState(0);

  useBeforePaint(() => {
    const el = probe.current;
    if (!el) return;
    scrollRoot.current = findScrollParent(el);
    const read = () => setOffset(Math.round(el.getBoundingClientRect().height));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    window.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", read);
    };
  }, []);

  return {
    probe,
    scrollRoot,
    offset,
  };
}

function useElementHeight(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useBeforePaint(() => {
    const el = ref.current;
    if (!active || !el) {
      setHeight(0);
      return;
    }
    const read = () => setHeight(Math.round(el.getBoundingClientRect().height));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  return { ref, height };
}

function StatePanel({
  icon,
  title,
  description,
  actions,
  error,
}: {
  icon: typeof OctagonAlertIcon;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  error?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const heading = ref.current?.querySelector<HTMLElement>(
      "[data-slot=empty-title]",
    );
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, []);
  return (
    <div
      ref={ref}
      role={error ? "alert" : undefined}
      data-slot="settings-layout-state"
      className="mx-auto w-full max-w-lg py-6"
    >
      <EmptyState
        size="md"
        headingLevel="h2"
        icon={icon}
        tone={error ? "error" : "neutral"}
        title={title}
        description={description}
        actions={actions}
      />
    </div>
  );
}

function SettingsSkeleton({
  index,
  aside,
  cols,
}: {
  index: boolean;
  aside: boolean;
  cols: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading settings"
      data-slot="settings-layout-skeleton"
      style={{ "--settings-cols": cols } as React.CSSProperties}
      className="flex flex-col gap-4 xl:grid xl:[grid-template-columns:var(--settings-cols)] xl:gap-6"
    >
      {index ? (
        <div className="hidden gap-2 xl:grid">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      ) : null}
      <div className="grid min-w-0 content-start gap-4 lg:gap-6">
        <ViewSkeleton variant="form" rows={3} />
        <ViewSkeleton variant="form" rows={2} />
      </div>
      {aside ? <Skeleton className="hidden h-64 rounded-lg xl:block" /> : null}
    </div>
  );
}

export function SettingsLayout({
  header,
  nav,
  tabs,
  sections = [],
  indexSearch = false,
  matchSection,
  width = "form",
  state = { kind: "ready" },
  readOnly = false,
  save,
  asideLabel = "Preview",
  asideCollapsibleOnPhone = true,
  skeleton,
  aside,
  banner,
  className,
  children,
}: SettingsLayoutProps) {
  const { probe, scrollRoot, offset } = useStickyMetrics();
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const chipRef = useRef<HTMLButtonElement>(null);

  const isReadOnly = Boolean(readOnly);
  const readOnlyReason =
    typeof readOnly === "object" ? readOnly.reason : undefined;
  const kind = resolveSettingsState({
    forbidden: state.kind === "forbidden",
    notFound: state.kind === "not-found",
    featureOff: state.kind === "feature-off",
    error: state.kind === "error",
    loading: state.kind === "loading",
  });
  const ready = kind === "ready";

  const navPlan = resolveNav({
    nav,
    tabs: Boolean(tabs?.items.length),
    sectionCount: sections.length,
  });
  const filtered = useMemo(
    () =>
      indexSearch
        ? filterSections(sections, query, matchSection)
        : { items: sections, noMatches: false },
    [indexSearch, sections, query, matchSection],
  );
  const hiddenIds = useMemo(
    () => new Set(filtered.items.filter((i) => i.hidden).map((i) => i.id)),
    [filtered.items],
  );
  const ctx = useMemo<SettingsContext>(
    () => ({
      readOnly: isReadOnly,
      query,
      isHidden: (id) => hiddenIds.has(id),
    }),
    [isReadOnly, query, hiddenIds],
  );

  const hasAside = aside != null;
  const cols = layoutColumns({ index: navPlan.index, aside: hasAside, width });
  const bar = saveBarProps(save, isReadOnly);
  const { prompt } = useUnsavedLeaveGuard({
    dirty:
      !isReadOnly &&
      save !== undefined &&
      guardNavigation({
        dirty: save.dirty,
        saving: save.saving,
        guard: save.guard,
      }) === "confirm",
    interceptLinks: true,
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 80rem)");
    const close = () => mq.matches && setSheetOpen(false);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  const asideOnPhone = hasAside && asideCollapsibleOnPhone;
  const stripSticky = navPlan.tabs && !navPlan.index;
  const strip = useElementHeight(stripSticky);

  const headerProps: PageHeaderProps = {
    ...header,
    loading: header.loading || kind === "loading",
    status: isReadOnly ? (
      <>
        {header.status}
        <ReadOnlyBadge />
      </>
    ) : (
      header.status
    ),
  };

  let body: ReactNode;
  if (kind === "loading") {
    body = skeleton ?? (
      <SettingsSkeleton index={navPlan.index} aside={hasAside} cols={cols} />
    );
  } else if (state.kind === "forbidden") {
    body = (
      <AccessGate
        allowed={false}
        mode="panel"
        reason="no-permission"
        requirement={state.requirement}
        className="min-h-0 py-6"
        action={
          state.onRequest
            ? { label: "Request access", onClick: state.onRequest }
            : undefined
        }
      >
        {null}
      </AccessGate>
    );
  } else if (state.kind === "feature-off") {
    const action = state.action;
    body = (
      <StatePanel
        key="feature-off"
        icon={PowerOffIcon}
        title={state.title}
        description={state.description}
        actions={
          action ? (
            action.href ? (
              <Button asChild>
                <a href={action.href}>{action.label}</a>
              </Button>
            ) : (
              <Button type="button" onClick={action.onSelect}>
                {action.label}
              </Button>
            )
          ) : undefined
        }
      />
    );
  } else if (state.kind === "not-found") {
    body = (
      <StatePanel
        key="not-found"
        icon={CompassIcon}
        title="Settings not found"
        description="They may have moved or been removed."
        actions={
          <Button asChild>
            <a href={state.backHref}>Go back</a>
          </Button>
        }
      />
    );
  } else if (state.kind === "error") {
    body = (
      <StatePanel
        key="error"
        error
        icon={OctagonAlertIcon}
        title="Settings could not be loaded"
        description={state.message ?? "Try again in a moment."}
        actions={
          <Button type="button" onClick={state.onRetry}>
            Retry
          </Button>
        }
      />
    );
  } else {
    body = (
      <div
        data-slot="settings-layout-body"
        style={{ "--settings-cols": cols } as React.CSSProperties}
        className="flex flex-col gap-4 xl:grid xl:[grid-template-columns:var(--settings-cols)] xl:gap-6"
      >
        {navPlan.index ? (
          <div className="grid content-start gap-2 max-xl:contents">
            {indexSearch ? (
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter settings"
                aria-label="Filter settings"
                className="h-8 text-sm"
              />
            ) : null}
            <ScrollSpyNav
              items={filtered.items}
              scrollRoot={scrollRoot}
              offset={offset}
              label="On this page"
            />
          </div>
        ) : null}
        <div
          id="settings-main"
          tabIndex={-1}
          data-slot="settings-layout-main"
          className="grid min-w-0 content-start gap-4 outline-none lg:gap-6"
        >
          {filtered.noMatches ? (
            <NoResultsState
              title="No settings match"
              description="Try a different word."
              clearLabel="Clear"
              onClear={() => setQuery("")}
            />
          ) : null}
          <AccessGate
            allowed={!isReadOnly}
            mode="readonly"
            banner={readOnlyReason}
            className="gap-4 lg:gap-6"
          >
            <div className="grid min-w-0 gap-4 lg:gap-6">
              {typeof children === "function" ? children(ctx) : children}
            </div>
          </AccessGate>
        </div>
        {hasAside ? (
          <aside
            aria-label={asideLabel}
            data-slot="settings-layout-aside"
            className={cn(
              "min-w-0",
              asideCollapsibleOnPhone && "hidden xl:block",
            )}
          >
            <div
              className="xl:sticky xl:overflow-y-auto"
              style={{
                top: `calc(${stickyTop(STICKY_GAP)} + ${strip.height}px)`,
                maxHeight: `calc(100dvh - var(${LAYOUT_VARS.headerHeight}, 0px) - var(${LAYOUT_VARS.subnavHeight}, 0px) - ${strip.height}px - 2rem)`,
              }}
            >
              {aside}
            </div>
          </aside>
        ) : null}
        {asideOnPhone ? (
          <Button
            ref={chipRef}
            type="button"
            variant="outline"
            size="sm"
            aria-haspopup="dialog"
            onClick={() => setSheetOpen(true)}
            style={{
              bottom: `calc(var(${LAYOUT_VARS.bottomBarHeight}, 0px) + 0.5rem)`,
            }}
            className="sticky z-20 self-end rounded-full bg-surface shadow-[var(--depth-md)] xl:hidden"
          >
            <PanelRightIcon aria-hidden />
            {asideLabel}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <Ctx.Provider value={ctx}>
      <div
        data-slot="settings-layout"
        data-state={kind}
        className={cn(
          "relative grid min-w-0 content-start gap-4 lg:gap-6",
          className,
        )}
      >
        {ready ? (
          <a
            href="#settings-main"
            className="sr-only rounded-md bg-surface px-3 py-2 text-sm focus:not-sr-only focus:absolute focus:z-20 focus-visible:ring-2 focus-visible:ring-ring"
          >
            Skip to settings form
          </a>
        ) : null}
        <div
          ref={probe}
          aria-hidden
          className="pointer-events-none invisible absolute w-0"
          style={{ height: stickyTop(STICKY_GAP) }}
        />
        <PageHeader {...headerProps} />
        {navPlan.tabs && tabs ? (
          <div
            ref={strip.ref}
            className={cn("bg-background", stripSticky && "sticky z-20")}
            style={stripSticky ? { top: stickyTop() } : undefined}
          >
            <SectionTabsNav
              aria-label={tabs.label ?? "Settings sections"}
              items={tabs.items}
              activeKey={tabs.activeKey}
            />
          </div>
        ) : null}
        {banner && ready ? (
          <div data-slot="settings-layout-banner">{banner}</div>
        ) : null}
        {body}
        {bar ? (
          <AppShell.BottomBar id="settings-save" layer="save">
            <UnsavedBar
              sticky={false}
              dirty={bar.dirty}
              dirtyCount={bar.dirtyCount}
              saving={bar.saving}
              error={bar.error}
              blockers={bar.blockers}
              disabledReason={bar.disabledReason}
              onSave={bar.onSave}
              onDiscard={bar.onDiscard}
            />
          </AppShell.BottomBar>
        ) : null}
        <LeaveGuardDialog prompt={prompt} />
        {asideOnPhone ? (
          <Sheet
            open={sheetOpen}
            onOpenChange={(open) => {
              setSheetOpen(open);
              if (!open) requestAnimationFrame(() => chipRef.current?.focus());
            }}
          >
            <SheetContent
              side="bottom"
              className="max-h-[85dvh] overflow-y-auto"
            >
              <SheetHeader>
                <SheetTitle>{asideLabel}</SheetTitle>
                <SheetDescription className="sr-only">
                  {asideLabel} of the current settings.
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-4">{aside}</div>
            </SheetContent>
          </Sheet>
        ) : null}
      </div>
    </Ctx.Provider>
  );
}
