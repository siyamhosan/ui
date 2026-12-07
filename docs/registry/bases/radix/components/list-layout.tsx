"use client";

import { CompassIcon } from "lucide-react";
import {
  Children,
  type ComponentType,
  Fragment,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  AccessGate,
  type AccessGateProps,
} from "@/registry/bases/radix/components/access-gate";
import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import {
  EmptyState,
  type EmptyStateProps,
} from "@/registry/bases/radix/components/empty-state";
import {
  type ListLayoutState,
  type ListPart,
  partOrder,
  rangeAnnouncement,
  resolveListState,
  sectionsVisible,
  stickyOffset,
  viewInputs,
} from "@/registry/bases/radix/components/list-layout-logic";
import {
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import {
  SectionTabsNav,
  type SectionTabsNavProps,
} from "@/registry/bases/radix/components/section-tabs-nav";
import {
  SelectionToolbar,
  type SelectionToolbarProps,
} from "@/registry/bases/radix/components/selection-toolbar";
import {
  type SkeletonVariant,
  ViewState,
} from "@/registry/bases/radix/components/view-state";
import {
  CONTENT_WIDTH,
  type ContentWidth,
  PAGE_GAP,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { ListLayoutState } from "@/registry/bases/radix/components/list-layout-logic";

export type StateCopy = Pick<
  EmptyStateProps,
  "title" | "description" | "icon" | "actions"
>;

export type ListLayoutProps = {
  /** Plural noun for announcements and default copy, such as "invoices". */
  label: string;
  /** Content width; use `wide` for dense tables. */
  width?: ContentWidth;
  /** Forces one state instead of deriving it from the inputs. */
  state?: ListLayoutState;
  /** Rows available to render. */
  count: number;
  loading?: boolean;
  /** Refetch with rows on screen. */
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  retrying?: boolean;
  /** Filters or search are narrowing the list. */
  filtered?: boolean;
  onClearFilters?: () => void;
  activeFilterCount?: number;
  /** Replaces the default copy per state; `error` uses only its title. */
  states?: Partial<
    Record<
      Exclude<ListLayoutState, "ready" | "loading" | "no-results">,
      StateCopy
    >
  >;
  /** Access check; when `allowed` is false the panel replaces everything below the header. */
  access?: Omit<AccessGateProps, "children" | "mode">;
  /** Shows the feature-off panel with this copy. */
  featureOff?: StateCopy | boolean;
  /** Shows the not-found panel, such as for an unknown parent id. */
  notFound?: StateCopy | boolean;
  /** Keeps the toolbar under the shell header while scrolling. Defaults to on. */
  stickyToolbar?: boolean;
  /** Skeleton for the results while loading. */
  skeleton?: Extract<SkeletonVariant, "table" | "cards" | "list">;
  /** Announces the visible range for screen readers; not needed with a PaginationBar. */
  range?: { page: number; pageSize: number; total: number };
  /** Id of the main landmark when used without an AppShell. */
  mainId?: string;
  /** Skip link to the results. Defaults to on without an AppShell. */
  skipLink?: boolean;
  className?: string;
  children: ReactNode;
};

type PartComponent<P> = ComponentType<P> & { part: ListPart };

function makePart<P>(part: ListPart): PartComponent<P> {
  const Part = (() => null) as unknown as PartComponent<P>;
  Part.part = part;
  return Part;
}

export type ListLayoutHeaderProps = Omit<PageHeaderProps, "as" | "loading">;
export type ListLayoutViewsProps = Omit<SectionTabsNavProps, "aria-label"> & {
  "aria-label"?: string;
};
export type ListLayoutToolbarProps = {
  children: ReactNode;
  /** Controls kept at the far end, such as a sort control. */
  trailing?: ReactNode;
  className?: string;
};
export type ListLayoutSummaryProps = {
  children: ReactNode;
  /** Number of tiles in the loading skeleton. */
  summaryCount?: number;
  className?: string;
};
export type ListLayoutResultsProps = {
  children: ReactNode;
  className?: string;
};
export type ListLayoutFooterProps = { children: ReactNode; className?: string };
export type ListLayoutSelectionProps = SelectionToolbarProps;

const Header = makePart<ListLayoutHeaderProps>("header");
const Views = makePart<ListLayoutViewsProps>("views");
const Toolbar = makePart<ListLayoutToolbarProps>("toolbar");
const Summary = makePart<ListLayoutSummaryProps>("summary");
const Results = makePart<ListLayoutResultsProps>("results");
const Footer = makePart<ListLayoutFooterProps>("footer");
const Selection = makePart<ListLayoutSelectionProps>("selection");

const SEARCH_SELECTOR =
  'input[type="search"], input[role="searchbox"], [data-list-search]';
const OVERLAY =
  "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]";
const EDITABLE =
  "input, textarea, select, [contenteditable='true'], [role=textbox], [role=searchbox], [role=combobox]";

function partOf(node: ReactNode): ListPart | undefined {
  if (!isValidElement(node)) return undefined;
  return (node.type as { part?: ListPart }).part;
}

function flatten(nodes: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(nodes).flatMap((node) => {
    if (!isValidElement(node)) return [node];
    const key = `${prefix}${node.key}`;
    if (node.type === Fragment) {
      return flatten(
        (node.props as { children?: ReactNode }).children,
        `${key}/`,
      );
    }
    return [cloneElement(node, { key })];
  });
}

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll") return p;
  }
  return null;
}

function StickyToolbar({
  sticky,
  trailing,
  className,
  children,
}: {
  sticky: boolean;
  trailing?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    const root = el?.closest<HTMLElement>("[data-slot=list-layout]");
    if (!el || !root) return;
    const write = () =>
      root.style.setProperty(
        "--list-toolbar-height",
        `${el.getBoundingClientRect().height}px`,
      );
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--list-toolbar-height");
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    const mark = sentinel.current;
    if (!sticky || !el || !mark) return;
    const top = Number.parseFloat(getComputedStyle(el).top) || 0;
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!(entry?.isIntersecting ?? true)),
      {
        root: scrollParent(el),
        rootMargin: `-${Math.round(top) + 1}px 0px 0px 0px`,
      },
    );
    io.observe(mark);
    return () => io.disconnect();
  }, [sticky]);

  return (
    <>
      <div
        ref={ref}
        role="search"
        data-slot="list-layout-toolbar"
        data-stuck={stuck || undefined}
        style={sticky ? { top: stickyOffset() } : undefined}
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-2",
          sticky &&
            "sticky z-30 border-b border-transparent bg-background py-2 data-[stuck=true]:border-edge",
          className,
        )}
      >
        {sticky ? (
          <div
            ref={sentinel}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-px h-px"
          />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {children}
        </div>
        {trailing ? (
          <div className="flex shrink-0 items-center gap-2">{trailing}</div>
        ) : null}
      </div>
    </>
  );
}

function ToolbarSkeleton() {
  return (
    <div aria-hidden className="flex gap-2 py-2">
      <Skeleton className="h-9 w-56 max-w-full" />
      <Skeleton className="h-9 w-24" />
    </div>
  );
}

function ViewsSkeleton() {
  return (
    <div aria-hidden className="flex gap-2">
      {[20, 24, 28].map((w) => (
        <Skeleton
          key={w}
          className="h-8 rounded-full"
          style={{ width: `${w * 4}px` }}
        />
      ))}
    </div>
  );
}

function SummarySkeleton({ count }: { count: number }) {
  return (
    <div
      aria-hidden
      className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(var(--tiles),minmax(0,1fr))]"
      style={
        { "--tiles": Math.min(Math.max(count, 1), 6) } as React.CSSProperties
      }
    >
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-20 rounded-lg" />
      ))}
    </div>
  );
}

const DEFAULT_GATE_COPY: Record<"not-found", StateCopy> = {
  "not-found": {
    title: "Not found",
    description: "It may have moved or been removed.",
    icon: CompassIcon,
  },
};

function ListLayoutRoot({
  label,
  width = "default",
  state: forced,
  count,
  loading,
  fetching,
  error,
  onRetry,
  retrying,
  filtered,
  onClearFilters,
  activeFilterCount,
  states,
  access,
  featureOff,
  notFound,
  stickyToolbar = true,
  skeleton = "table",
  range,
  mainId = "main",
  skipLink,
  className,
  children,
}: ListLayoutProps) {
  const { hasShell } = useAppShell();
  const resultsId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const showSkip = skipLink ?? !hasShell;
  const Label = label.charAt(0).toUpperCase() + label.slice(1);

  const { state } = resolveListState({
    forbidden: access ? !access.allowed : false,
    featureOff: Boolean(featureOff),
    notFound: Boolean(notFound),
    loading,
    error,
    count,
    filtered,
    forceState: forced,
  });
  const show = sectionsVisible(state);
  const focusStage = useRef<"waiting" | "armed" | "done">("waiting");
  if (state !== "loading" && focusStage.current === "waiting")
    focusStage.current = "armed";
  const focusHeader = focusStage.current === "armed";
  useEffect(() => {
    if (focusStage.current === "armed") focusStage.current = "done";
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      if (target?.closest?.(`${EDITABLE}, ${OVERLAY}`)) return;
      const field =
        rootRef.current?.querySelector<HTMLElement>(SEARCH_SELECTOR);
      if (!field) return;
      event.preventDefault();
      field.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const clearFilters = useCallback(() => {
    onClearFilters?.();
    requestAnimationFrame(() =>
      rootRef.current?.querySelector<HTMLElement>(SEARCH_SELECTOR)?.focus(),
    );
  }, [onClearFilters]);

  const parts = partOrder(flatten(children), partOf);
  const byPart = (part: ListPart) =>
    parts.find((p) => partOf(p) === part) as
      | ReactElement<Record<string, unknown>>
      | undefined;
  const extras = parts.filter((p) => partOf(p) === undefined);

  const header = byPart("header") as
    | ReactElement<ListLayoutHeaderProps>
    | undefined;
  const views = byPart("views") as
    | ReactElement<ListLayoutViewsProps>
    | undefined;
  const toolbar = byPart("toolbar") as
    | ReactElement<ListLayoutToolbarProps>
    | undefined;
  const summary = byPart("summary") as
    | ReactElement<ListLayoutSummaryProps>
    | undefined;
  const results = byPart("results") as
    | ReactElement<ListLayoutResultsProps>
    | undefined;
  const footer = byPart("footer") as
    | ReactElement<ListLayoutFooterProps>
    | undefined;
  const selection = byPart("selection") as
    | ReactElement<ListLayoutSelectionProps>
    | undefined;

  const gated =
    state === "forbidden" || state === "feature-off" || state === "not-found";
  const copyFor = (
    key: "forbidden" | "feature-off" | "not-found",
  ): Partial<StateCopy> => {
    const own =
      key === "feature-off"
        ? featureOff
        : key === "not-found"
          ? notFound
          : undefined;
    return {
      ...(key === "not-found" ? DEFAULT_GATE_COPY["not-found"] : {}),
      ...states?.[key],
      ...(typeof own === "object" ? own : {}),
    };
  };

  let gate: ReactNode = null;
  if (state === "forbidden" || state === "feature-off") {
    const copy = copyFor(state);
    gate = (
      <>
        <AccessGate
          {...access}
          allowed={false}
          mode="panel"
          reason={
            state === "feature-off"
              ? "feature-off"
              : (access?.reason ?? "no-permission")
          }
          title={copy?.title ?? access?.title}
          description={copy?.description ?? access?.description}
        >
          {null}
        </AccessGate>
        {copy?.actions ? (
          <div className="flex justify-center gap-2">{copy.actions}</div>
        ) : null}
      </>
    );
  } else if (state === "not-found") {
    const copy = copyFor("not-found");
    gate = (
      <div
        data-slot="list-layout-not-found"
        className="flex min-h-[40dvh] items-center justify-center"
      >
        <EmptyState
          size="md"
          headingLevel="h2"
          icon={copy?.icon ?? CompassIcon}
          title={copy?.title ?? "Not found"}
          description={copy?.description}
          actions={copy?.actions}
        />
      </div>
    );
  }

  const inputs = viewInputs(state, { count, error });
  const emptyCopy = states?.empty;
  const loadingState = state === "loading";
  const resultsHeading = (
    <h2 id={resultsId} tabIndex={-1} className="sr-only outline-none">
      {Label} results
    </h2>
  );

  const Wrapper = hasShell ? "div" : "main";

  return (
    <>
      {showSkip && show.results && results ? (
        <a
          href={`#${resultsId}`}
          data-slot="skip-to-content"
          className="sr-only rounded-md bg-surface px-3 py-2 text-sm font-medium shadow-[var(--depth-lg)] ring-2 ring-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60]"
        >
          Skip to results
        </a>
      ) : null}
      <Wrapper
        ref={rootRef as never}
        id={hasShell ? undefined : mainId}
        data-slot="list-layout"
        data-state={state}
        className={cn(
          "relative mx-auto flex w-full min-w-0 flex-col",
          PAGE_GAP,
          CONTENT_WIDTH[width],
          !hasShell && cn(PAGE_PADDING_X, PAGE_PADDING_Y),
          className,
        )}
      >
        {show.header && header ? (
          <PageHeader
            {...header.props}
            as="h1"
            focusOnMount={focusHeader}
            loading={loadingState}
          />
        ) : null}

        {gated ? gate : null}

        {show.views && views ? (
          loadingState ? (
            <ViewsSkeleton />
          ) : (
            <SectionTabsNav
              {...views.props}
              aria-label={views.props["aria-label"] ?? `${Label} views`}
            />
          )
        ) : null}

        {show.toolbar && toolbar ? (
          loadingState ? (
            <ToolbarSkeleton />
          ) : (
            <StickyToolbar
              sticky={stickyToolbar}
              trailing={toolbar.props.trailing}
              className={toolbar.props.className}
            >
              {toolbar.props.children}
            </StickyToolbar>
          )
        ) : null}

        {show.summary && summary ? (
          <section
            aria-label="Summary"
            data-slot="list-layout-summary"
            className={cn("min-w-0", summary.props.className)}
          >
            <h2 className="sr-only">Summary</h2>
            {loadingState ? (
              <SummarySkeleton count={summary.props.summaryCount ?? 4} />
            ) : (
              summary.props.children
            )}
          </section>
        ) : null}

        {show.results && results ? (
          <section
            data-slot="list-layout-results"
            aria-labelledby={resultsId}
            aria-busy={fetching || loadingState || undefined}
            className={cn("min-w-0", results.props.className)}
          >
            {resultsHeading}
            <ViewState
              label={label}
              count={inputs.count}
              loading={inputs.loading}
              fetching={fetching}
              error={inputs.error}
              onRetry={onRetry}
              retrying={retrying}
              skeleton={skeleton}
              emptyState={emptyCopy}
              noResults={
                inputs.filtered
                  ? { activeCount: activeFilterCount, onClear: clearFilters }
                  : undefined
              }
              errorTitle={states?.error?.title}
            >
              {results.props.children}
            </ViewState>
          </section>
        ) : null}

        {extras}

        {show.footer && footer ? (
          <div
            data-slot="list-layout-footer"
            className={cn("min-w-0", footer.props.className)}
          >
            {footer.props.children}
          </div>
        ) : null}

        {range ? (
          <output aria-live="polite" className="sr-only">
            {rangeAnnouncement({ ...range, label })}
          </output>
        ) : null}

        {state === "ready" && selection && selection.props.count > 0 ? (
          <AppShell.BottomBar id="list-selection" layer="selection">
            <div role="region" aria-label="Bulk actions">
              <SelectionToolbar
                noun={label}
                {...selection.props}
                placement="inline"
              />
            </div>
          </AppShell.BottomBar>
        ) : null}
      </Wrapper>
    </>
  );
}

export const ListLayout = Object.assign(ListLayoutRoot, {
  Header,
  Views,
  Toolbar,
  Summary,
  Results,
  Footer,
  Selection,
});
