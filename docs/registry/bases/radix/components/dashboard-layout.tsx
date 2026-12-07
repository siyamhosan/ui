"use client";

import { ArrowLeftIcon, RefreshCwIcon } from "lucide-react";
import {
  Children,
  type CSSProperties,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { GateReason } from "@/registry/bases/radix/components/access-gate-logic";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import { SkipToContent } from "@/registry/bases/radix/components/app-sidebar";
import { BusyLine } from "@/registry/bases/radix/components/busy-line";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  DEFAULT_STALE_MS,
  gapRows,
  kpiColumns,
  type PageState,
  refreshAnnouncement,
  resolvePageState,
  type ResponsiveSpan,
  type SectionIndexMode,
  showSectionIndex,
  skeletonRows,
  spanClasses,
  staleness,
  widgetFromStatus,
  type WidgetStatus,
} from "@/registry/bases/radix/components/dashboard-layout-logic";
import {
  EmptyState,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import {
  LiveIndicator,
  type LiveState,
} from "@/registry/bases/radix/components/live-indicator";
import {
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { RetryNotice } from "@/registry/bases/radix/components/retry-notice";
import {
  type ScrollSpyItem,
  ScrollSpyNav,
} from "@/registry/bases/radix/components/scroll-spy-nav";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatTile } from "@/registry/bases/radix/components/stat-tile";
import {
  CONTENT_WIDTH,
  type ContentWidth,
  PAGE_GAP,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type {
  ResponsiveSpan,
  Span,
  WidgetStatus,
} from "@/registry/bases/radix/components/dashboard-layout-logic";

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const MIN_HEIGHT = {
  sm: "min-h-32",
  md: "min-h-48",
  lg: "min-h-72",
} as const;

const SKELETON_HEIGHT = { sm: "h-32", md: "h-48", lg: "h-72" } as const;

type WidgetHeight = keyof typeof MIN_HEIGHT;

export type DashboardHeader = Omit<PageHeaderProps, "loading"> & {
  /** When the data was last loaded; drives the "Updated" line. */
  updatedAt?: Date | number | null;
  /** Overrides the indicator derived from `updatedAt`. */
  live?: LiveState;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export type DashboardForbidden = {
  reason?: GateReason;
  /** Human name of what is missing, such as "Billing access". */
  requirement?: string;
  title?: string;
  description?: ReactNode;
  requestText?: string | ((requirement: string) => string);
  action?: { label: string; href?: string; onClick?: () => void };
};

export type DashboardNotFound = {
  title?: string;
  description?: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export type DashboardLayoutProps = {
  header: DashboardHeader;
  /** Date range or range select, placed in the header next to Refresh. */
  period?: ReactNode;
  /** Filter controls; pass `ResponsiveFilters` to get the phone sheet. */
  filters?: ReactNode;
  stickyFilters?: boolean;
  /** `loading` shows the skeleton only while `hasData` is false; with data it becomes a quiet refresh. */
  state?: PageState;
  /** True once any data is on screen, so a reload or a failed refresh keeps it. */
  hasData?: boolean;
  onRetry?: () => void;
  /** Reason shown with the error state. */
  error?: ReactNode;
  forbidden?: DashboardForbidden;
  notFound?: DashboardNotFound;
  width?: ContentWidth;
  /** `auto` reads whether an `AppShell` wraps the page. */
  shell?: "auto" | "standalone";
  /** Jump list of the sections, shown from four sections by default. */
  sectionIndex?: SectionIndexMode;
  /** Milliseconds after which `updatedAt` counts as stale. */
  staleAfterMs?: number;
  /** Routed through the app shell's bottom bar stack, or a sticky bar without one. */
  bottomBar?: ReactNode;
  className?: string;
  children?: ReactNode;
};

type Collected = {
  sections: { id: string; title: ReactNode; spans: ResponsiveSpan[] }[];
  kpiCount: number;
};

function walk(nodes: ReactNode, visit: (el: ReactElement) => void) {
  Children.forEach(nodes, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      walk((child.props as { children?: ReactNode }).children, visit);
      return;
    }
    visit(child);
  });
}

function collect(children: ReactNode): Collected {
  const out: Collected = { sections: [], kpiCount: 0 };
  walk(children, (el) => {
    const props = el.props as Record<string, unknown>;
    if (el.type === Kpis) {
      out.kpiCount =
        typeof props.count === "number"
          ? props.count
          : Children.toArray(props.children as ReactNode).length;
    } else if (el.type === Section) {
      const spans: ResponsiveSpan[] = [];
      walk(props.children as ReactNode, (w) => {
        if (w.type === Widget)
          spans.push((w.props as { span?: ResponsiveSpan }).span ?? 12);
      });
      out.sections.push({
        id: String(props.id),
        title: props.title as ReactNode,
        spans,
      });
    }
  });
  return out;
}

const SCROLL_ROOT = "[data-slot=app-shell-scroll]";

function useScrollRoot(ref: RefObject<HTMLElement | null>) {
  const holder = useRef<HTMLElement | null>(null);
  const [, setReady] = useState(false);
  useBeforePaint(() => {
    holder.current = ref.current?.closest<HTMLElement>(SCROLL_ROOT) ?? null;
    setReady(true);
  }, [ref]);
  return holder;
}

function useHeight(ref: RefObject<HTMLElement | null>, watch: boolean) {
  const [height, setHeight] = useState(0);
  useBeforePaint(() => {
    const el = ref.current;
    if (!watch || !el) {
      setHeight(0);
      return;
    }
    const write = () =>
      setHeight(Math.round(el.getBoundingClientRect().height));
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, watch]);
  return height;
}

function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [intervalMs]);
  return now;
}

function UpdatedLine({
  updatedAt,
  live,
  staleAfterMs,
  failed,
}: {
  updatedAt?: Date | number | null;
  live?: LiveState;
  staleAfterMs: number;
  failed: boolean;
}) {
  const now = useNow();
  if (updatedAt == null && !live) return null;
  const derived: LiveState =
    live ??
    (failed
      ? "error"
      : now === null
        ? "idle"
        : staleness(updatedAt, now, staleAfterMs));
  return (
    <p
      data-slot="dashboard-layout-updated"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
    >
      <LiveIndicator state={derived} size="sm" />
      {updatedAt != null ? (
        <span>
          {failed ? "Showing data from " : "Updated "}
          <RelativeTime value={updatedAt} focusable={false} />
        </span>
      ) : null}
    </p>
  );
}

function RefreshButton({
  onRefresh,
  refreshing,
}: {
  onRefresh: () => void;
  refreshing?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onRefresh}
      disabled={refreshing}
      aria-busy={refreshing || undefined}
    >
      <RefreshCwIcon
        aria-hidden
        className={cn(refreshing && "motion-safe:animate-spin")}
      />
      {refreshing ? "Refreshing" : "Refresh"}
    </Button>
  );
}

function KpiSkeleton({ count }: { count: number }) {
  return (
    <div
      aria-hidden
      data-slot="dashboard-layout-kpis"
      className={cn("grid", PAGE_GAP, kpiColumns(count))}
    >
      {Array.from({ length: count }, (_, i) => (
        <StatTile key={i} label="" value="" loading />
      ))}
    </div>
  );
}

function PageSkeleton({
  collected,
  filters,
}: {
  collected: Collected;
  filters: boolean;
}) {
  const sections = collected.sections.some((s) => s.spans.length)
    ? collected.sections.filter((s) => s.spans.length)
    : [{ id: "skeleton", title: "", spans: [{ lg: 8 }, { lg: 4 }, 12] }];
  return (
    <div
      aria-hidden
      data-slot="dashboard-layout-skeleton"
      className={cn("grid", PAGE_GAP)}
    >
      {filters ? <Skeleton className="h-12 w-full rounded-lg" /> : null}
      <KpiSkeleton count={collected.kpiCount || 4} />
      {sections.map((section) => (
        <div key={section.id} className="grid gap-3">
          <Skeleton className="h-6 w-40" />
          <div className={cn("grid grid-cols-12", PAGE_GAP)}>
            {skeletonRows(section.spans).flatMap((row, r) =>
              row.map((span, i) => (
                <Skeleton
                  key={`${r}-${i}`}
                  className={cn("h-48 rounded-lg", spanClasses(span))}
                />
              )),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export type KpisProps = {
  columns?: 2 | 3 | 4 | 5;
  /** Stat tiles. */
  children?: ReactNode;
  loading?: boolean;
  /** Skeleton tiles to draw while loading. */
  count?: number;
  className?: string;
};

function Kpis({ columns = 4, children, loading, count, className }: KpisProps) {
  const total = count ?? Children.toArray(children).length;
  if (loading) return <KpiSkeleton count={count ?? (total || columns)} />;
  return (
    <div
      role="group"
      aria-label="Key figures"
      data-slot="dashboard-layout-kpis"
      className={cn("grid", PAGE_GAP, kpiColumns(total, columns), className)}
    >
      {children}
    </div>
  );
}

export type SectionProps = {
  /** Anchor id for the section index; the heading id is `${id}-title`. */
  id: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Widgets. */
  children?: ReactNode;
  className?: string;
};

function Section({
  id,
  title,
  description,
  actions,
  children,
  className,
}: SectionProps) {
  const gaps = useMemo(() => {
    if (process.env.NODE_ENV === "production") return false;
    const spans: ResponsiveSpan[] = [];
    walk(children, (w) => {
      if (w.type === Widget)
        spans.push((w.props as { span?: ResponsiveSpan }).span ?? 12);
    });
    return gapRows(spans).length > 0;
  }, [children]);
  useEffect(() => {
    if (gaps)
      console.warn(
        `DashboardLayout.Section "${id}": widget spans leave empty columns on lg. Make each row add up to 12.`,
      );
  }, [gaps, id]);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-slot="dashboard-layout-section"
      className={cn(
        "grid min-w-0 scroll-mt-[calc(var(--app-header-height,0px)+var(--app-subnav-height,0px)+var(--dashboard-strip-height,0px)+1rem)]",
        PAGE_GAP,
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="grid min-w-0 gap-0.5">
          <h2
            id={`${id}-title`}
            tabIndex={-1}
            className="text-lg font-semibold tracking-tight outline-none"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>

      <div className={cn("grid grid-cols-12", PAGE_GAP)}>{children}</div>
    </section>
  );
}

export type WidgetProps = {
  /** A plain number stacks below `lg` and takes that width from `lg`. */
  span?: ResponsiveSpan;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Loading, error, empty or ready. Only this widget changes, never the page. */
  status?: WidgetStatus;
  /** Keeps the data and adds a "Could not refresh" line. */
  stale?: boolean;
  onRetry?: () => void;
  /** Reason shown with the error state. */
  error?: ReactNode;
  /** Shown when `status` is `empty`; a string becomes the title of an empty state. */
  empty?: ReactNode;
  /** The empty state comes from filters, so it offers to clear them. */
  filtered?: boolean;
  onClearFilters?: () => void;
  /** Reserves the body height so the card does not jump between states. */
  minHeight?: WidgetHeight;
  collapsible?: boolean;
  id?: string;
  className?: string;
  children?: ReactNode;
};

function Widget({
  span,
  title,
  description,
  actions,
  status = "ready",
  stale,
  onRetry,
  error,
  empty,
  filtered,
  onClearFilters,
  minHeight = "md",
  collapsible,
  id,
  className,
  children,
}: WidgetProps) {
  const auto = useId();
  const widgetId = id ?? `widget-${auto.replace(/:/g, "")}`;
  const decision = widgetFromStatus(status, { stale, filtered });
  const min = MIN_HEIGHT[minHeight];

  let body: ReactNode;
  if (decision.kind === "loading") {
    body = (
      <output aria-busy="true" className="block">
        <span className="sr-only">Loading</span>
        <Skeleton
          aria-hidden
          className={cn("w-full rounded-md", SKELETON_HEIGHT[minHeight])}
        />
      </output>
    );
  } else if (decision.kind === "error") {
    body = (
      <div className={cn("grid items-center", min)}>
        <RetryNotice
          tone="error"
          title="Could not load this widget"
          onRetry={() => {
            onRetry?.();
            document.getElementById(`${widgetId}-title`)?.focus();
          }}
        >
          {error}
        </RetryNotice>
      </div>
    );
  } else if (decision.kind === "no-results" || decision.kind === "empty") {
    body = (
      <div className={cn("grid items-center", min)}>
        {decision.kind === "no-results" && onClearFilters ? (
          <NoResultsState bordered={false} onClear={onClearFilters} />
        ) : typeof empty === "string" || empty === undefined ? (
          <EmptyState bordered={false} title={empty ?? "Nothing to show yet"} />
        ) : (
          empty
        )}
      </div>
    );
  } else {
    body = (
      <div className={cn("grid gap-3", min)}>
        {decision.stale ? (
          <Callout tone="warning" compact>
            Could not refresh. Showing the last data.
          </Callout>
        ) : null}
        {children}
      </div>
    );
  }

  return (
    <div
      data-slot="dashboard-layout-widget"
      data-status={decision.kind}
      className={cn("min-w-0", spanClasses(span))}
    >
      <SectionCard
        id={widgetId}
        title={title}
        description={description}
        actions={actions}
        headingLevel={3}
        collapsible={collapsible}
        className={cn("h-full", className)}
      >
        {body}
      </SectionCard>
    </div>
  );
}

function Notice({ children }: { children?: ReactNode }) {
  return <div data-slot="dashboard-layout-notice">{children}</div>;
}

function DashboardLayoutRoot({
  header,
  period,
  filters,
  stickyFilters = true,
  state = "ready",
  hasData = false,
  onRetry,
  error,
  forbidden,
  notFound,
  width = "wide",
  shell = "auto",
  sectionIndex = "auto",
  staleAfterMs = DEFAULT_STALE_MS,
  bottomBar,
  className,
  children,
}: DashboardLayoutProps) {
  const { hasShell } = useAppShell();
  const standalone = shell === "standalone" || !hasShell;
  const decision = resolvePageState({ state, hasAnyData: hasData });
  const {
    updatedAt,
    live,
    onRefresh,
    refreshing: headerRefreshing,
    ...headerProps
  } = header;
  const refreshing = Boolean(headerRefreshing) || decision.refreshing;
  const ready = decision.kind === "ready";

  const collected = useMemo(() => collect(children), [children]);
  const [lastKpis, setLastKpis] = useState(0);
  if (ready && collected.kpiCount && collected.kpiCount !== lastKpis)
    setLastKpis(collected.kpiCount);
  const skeletonCollected = {
    ...collected,
    kpiCount: collected.kpiCount || lastKpis,
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const scrollRoot = useScrollRoot(rootRef);
  const hasStrip = Boolean(filters) && ready;
  const stripHeight = useHeight(stripRef, hasStrip && stickyFilters);
  const [headerHeight, setHeaderHeight] = useState(0);
  useBeforePaint(() => {
    const doc = rootRef.current?.ownerDocument;
    const els = ["header", "subnav"].flatMap((slot) => {
      const el = doc?.querySelector<HTMLElement>(
        `[data-slot=app-shell-${slot}]`,
      );
      return el ? [el] : [];
    });
    const write = () =>
      setHeaderHeight(
        els.reduce(
          (sum, el) => sum + Math.round(el.getBoundingClientRect().height),
          0,
        ),
      );
    write();
    const ro = new ResizeObserver(write);
    for (const el of els) ro.observe(el);
    return () => ro.disconnect();
  }, [hasShell]);

  const items: ScrollSpyItem[] = collected.sections.map((s) => ({
    id: s.id,
    label: typeof s.title === "string" ? s.title : s.id,
  }));
  const index = ready && showSectionIndex(sectionIndex, items.length);

  const wasRefreshing = useRef(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const text = refreshAnnouncement(
      wasRefreshing.current,
      refreshing,
      decision.notice,
    );
    wasRefreshing.current = refreshing;
    if (refreshing) setMessage("");
    else if (text) setMessage(text);
  }, [refreshing, decision.notice]);

  const title = (
    <PageHeader
      {...headerProps}
      loading={decision.kind === "loading"}
      trailing={
        <>
          {headerProps.trailing}
          {ready ? (
            <div
              data-slot="dashboard-layout-period"
              className="flex flex-wrap items-center gap-2"
            >
              {period}
              {onRefresh ? (
                <RefreshButton onRefresh={onRefresh} refreshing={refreshing} />
              ) : null}
            </div>
          ) : null}
        </>
      }
    />
  );

  let body: ReactNode;
  if (decision.kind === "loading") {
    body = (
      <PageSkeleton collected={skeletonCollected} filters={Boolean(filters)} />
    );
  } else if (decision.kind === "error") {
    body = (
      <RetryNotice
        tone="error"
        title="Could not load the dashboard"
        onRetry={onRetry ?? (() => {})}
      >
        {error}
      </RetryNotice>
    );
  } else if (decision.kind === "forbidden" || decision.kind === "feature-off") {
    body = (
      <AccessGate
        allowed={false}
        mode="panel"
        reason={
          forbidden?.reason ??
          (decision.kind === "feature-off" ? "feature-off" : "no-permission")
        }
        requirement={forbidden?.requirement}
        title={forbidden?.title}
        description={forbidden?.description}
        requestText={forbidden?.requestText}
        action={forbidden?.action}
        className="min-h-[40dvh]"
      >
        {null}
      </AccessGate>
    );
  } else if (decision.kind === "not-found") {
    body = (
      <EmptyState
        size="md"
        headingLevel="h2"
        title={notFound?.title ?? "Dashboard not found"}
        description={
          notFound?.description ?? "It may have moved or been removed."
        }
        actions={
          notFound?.backHref ? (
            <Button asChild variant="outline">
              <a href={notFound.backHref}>
                <ArrowLeftIcon aria-hidden />
                {notFound.backLabel ?? "Go back"}
              </a>
            </Button>
          ) : undefined
        }
      />
    );
  } else {
    const content = (
      <div className={cn("grid min-w-0", PAGE_GAP)}>
        {decision.notice ? (
          <RetryNotice
            title="Could not refresh the dashboard"
            onRetry={onRetry ?? (() => {})}
          >
            Showing the last data that loaded.
          </RetryNotice>
        ) : null}
        {children}
      </div>
    );
    body = index ? (
      <div className="min-w-0 xl:grid xl:grid-cols-[11rem_minmax(0,1fr)] xl:gap-6">
        <ScrollSpyNav
          items={items}
          label="Sections"
          offset={headerHeight + stripHeight}
          scrollRoot={scrollRoot}
          updateHash={!hasShell || shell === "standalone"}
          className="max-xl:mb-4"
        />
        {content}
      </div>
    ) : (
      content
    );
  }

  const firstSection = collected.sections[0]?.id;
  const frame = (
    <div
      ref={rootRef}
      data-slot="dashboard-layout"
      data-state={decision.kind}
      aria-busy={decision.kind === "loading" || undefined}
      style={
        { "--dashboard-strip-height": `${stripHeight}px` } as CSSProperties
      }
      className={cn("relative grid min-w-0", PAGE_GAP, className)}
    >
      <BusyLine active={refreshing} />
      <div role="status" className="sr-only">
        {decision.kind === "loading" ? "Loading dashboard" : message}
      </div>
      <div className="grid gap-2">
        {title}
        {ready ? (
          <UpdatedLine
            updatedAt={updatedAt}
            live={live}
            staleAfterMs={staleAfterMs}
            failed={decision.notice}
          />
        ) : null}
      </div>
      {hasStrip ? (
        <div
          ref={stripRef}
          data-slot="dashboard-layout-filters"
          style={stickyFilters ? { top: stickyTop() } : undefined}
          className={cn(
            "z-20 rounded-lg border border-edge bg-surface p-2",
            stickyFilters && "sticky",
          )}
        >
          {filters}
        </div>
      ) : null}
      {body}
      {bottomBar && ready ? (
        <AppShell.BottomBar id="dashboard-layout-bar" layer="action">
          {bottomBar}
        </AppShell.BottomBar>
      ) : null}
    </div>
  );

  if (!standalone) return frame;
  return (
    <main
      id="main-content"
      data-slot="dashboard-layout-main"
      className={cn(
        "relative mx-auto w-full",
        CONTENT_WIDTH[width],
        PAGE_PADDING_X,
        PAGE_PADDING_Y,
      )}
    >
      {firstSection && ready ? (
        <SkipToContent href={`#${firstSection}`}>
          Skip to dashboard content
        </SkipToContent>
      ) : null}
      {frame}
    </main>
  );
}

export const DashboardLayout = Object.assign(DashboardLayoutRoot, {
  Kpis,
  Section,
  Widget,
  Notice,
});
