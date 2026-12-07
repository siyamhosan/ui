"use client";

import {
  ArrowLeftIcon,
  BanIcon,
  InboxIcon,
  PanelRightIcon,
  SearchXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import {
  Children,
  createContext,
  type CSSProperties,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  arrowTarget,
  PREV_NEXT_KEYS,
} from "@/registry/bases/radix/components/list-nav-logic";
import { RetryButton } from "@/registry/bases/radix/components/retry-notice";
import { paneToFocus } from "@/registry/bases/radix/components/split-pane-logic";
import {
  asideMode,
  clampListWidth,
  LIST_PRESETS_PX,
  NARROW_BELOW_PX,
  nextSelection,
  positionAnnouncement,
  resizeKey,
  scrollMemory,
  singularOf,
  stateToView,
  visiblePanes,
  type VisiblePanes,
} from "@/registry/bases/radix/components/workspace-layout-logic";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  fillHeight,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type OutcomeKind = "forbidden" | "feature-off" | "not-found";

type OutcomeCopy = {
  title?: string;
  description?: string;
  actions?: ReactNode;
};

export type WorkspaceState =
  | { kind: "ready" }
  | { kind: "loading" }
  | { kind: "error"; message: string; onRetry(): void; retrying?: boolean }
  | {
      kind: "empty";
      title: string;
      description?: string;
      actions?: ReactNode;
    }
  | ({ kind: OutcomeKind } & OutcomeCopy);

export type WorkspaceDetailState = Exclude<
  WorkspaceState,
  { kind: "empty" } | { kind: "ready" }
>;

const OUTCOME_COPY: Record<
  OutcomeKind,
  { title: string; description: string }
> = {
  forbidden: {
    title: "You do not have access",
    description: "Ask an admin to grant access to this area.",
  },
  "feature-off": {
    title: "This feature is turned off",
    description: "It is not enabled for this workspace.",
  },
  "not-found": {
    title: "Not found",
    description: "It may have been deleted or moved.",
  },
};

const OUTCOME_ICON = {
  forbidden: BanIcon,
  "feature-off": BanIcon,
  "not-found": SearchXIcon,
} as const;

type AsideProps = { title: string; children: ReactNode; className?: string };

type Ctx = {
  label: string;
  singular: string;
  selectedId: string | null;
  onSelect(id: string | null): void;
  panes: VisiblePanes;
  narrow: boolean;
  ids: readonly string[];
  asideInline: boolean;
  aside: ReactElement<AsideProps> | null;
  asideOpen: boolean;
  setAsideOpen(open: boolean): void;
  bottomBar: "shell" | "inline";
  hasShell: boolean;
  listId: string;
  detailId: string;
  asidePanelId: string;
  listRef: RefObject<HTMLElement | null>;
  detailRef: RefObject<HTMLElement | null>;
  enterRef: RefObject<boolean>;
  focusDetail(): void;
};

const WorkspaceContext = createContext<Ctx | null>(null);

function useWorkspace(part: string): Ctx {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error(`${part} must be used inside WorkspaceLayout.`);
  return ctx;
}

function isOwnEvent(e: KeyboardEvent<HTMLElement>): boolean {
  return e.target instanceof Node && e.currentTarget.contains(e.target);
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

function useFrameWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(el.getBoundingClientRect().width);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

/** Returns the on-screen keyboard height in px on browsers where it does not resize the layout viewport. */
export function useVisualViewportBottom(enabled = true): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = typeof window === "undefined" ? null : window.visualViewport;
    if (!enabled || !vv) return;
    const read = () =>
      setInset(
        Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)),
      );
    read();
    vv.addEventListener("resize", read);
    vv.addEventListener("scroll", read);
    return () => {
      vv.removeEventListener("resize", read);
      vv.removeEventListener("scroll", read);
      setInset(0);
    };
  }, [enabled]);
  return inset;
}

function readStored(key: string | undefined): number | null {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    const n = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function writeStored(key: string | undefined, value: number | null) {
  if (!key) return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be blocked; the width then lasts only for the session.
  }
}

export type WorkspaceLayoutProps = {
  /** Plural noun such as "tickets"; names the landmarks and announcements. */
  label: string;
  /** The selected item id; routing is the page's job. */
  selectedId: string | null;
  /** Called with an id, or null for Back on a narrow frame. */
  onSelect(id: string | null): void;
  /** Optional page header shown above the frame. */
  header?: ReactNode;
  /** Page-level state that replaces the whole frame. */
  state?: WorkspaceState;
  listWidth?: "sm" | "md" | "lg" | (string & {});
  /** `auto` shows the aside inline on wide frames and as a disclosure below; `off` hides it. */
  aside?: "auto" | "off";
  /** Lets the list width be dragged and set with the keyboard; `storageKey` persists it. */
  resizable?: { storageKey?: string; min?: number; max?: number };
  /** `shell` sends the phone selection toolbar to the AppShell bottom bar; `inline` keeps it in the list pane. */
  bottomBar?: "shell" | "inline";
  /** Frame height: `fill` fills the viewport under the shell, or pass any CSS height. */
  height?: "fill" | (string & {});
  /** Keeps the detail footer above an on-screen keyboard that does not resize the page. */
  keyboardAware?: boolean;
  className?: string;
  children: ReactNode;
};

function WorkspaceRoot({
  label,
  selectedId,
  onSelect,
  header,
  state = { kind: "ready" },
  listWidth = "sm",
  aside = "auto",
  resizable,
  bottomBar = "shell",
  height = "fill",
  keyboardAware = false,
  className,
  children,
}: WorkspaceLayoutProps) {
  const { hasShell } = useAppShell();
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const enterRef = useRef(false);
  const ids = useId();
  const width = useFrameWidth(frameRef);
  const kb = useVisualViewportBottom(keyboardAware);
  const [asideOpen, setAsideOpen] = useState(false);
  const [dragWidth, setDragWidth] = useState<number | null>(null);

  const parts = Children.toArray(children).filter(isValidElement);
  const listEl = parts.find((p) => p.type === WorkspaceList) as
    | ReactElement<ListProps>
    | undefined;
  const detailEl = parts.find((p) => p.type === WorkspaceDetail);
  const asideEl = parts.find((p) => p.type === WorkspaceAside) as
    | ReactElement<AsideProps>
    | undefined;
  const rowIds = listEl?.props.ids ?? [];

  const measured = width > 0;
  const narrow = measured && width < NARROW_BELOW_PX;
  const mode = asideEl ? asideMode(measured ? width : 1280, aside) : "off";
  const asideInline = mode === "inline" && Boolean(selectedId);
  const panes = visiblePanes(Boolean(selectedId), narrow, asideInline);

  const bounds = {
    min: resizable?.min ?? 256,
    max: resizable?.max ?? 480,
  };
  const storageKey = resizable?.storageKey;
  const isResizable = Boolean(resizable);
  useLayoutEffect(() => {
    if (isResizable) setDragWidth(readStored(storageKey));
  }, [isResizable, storageKey]);
  const resizedPx =
    resizable && dragWidth !== null
      ? clampListWidth(dragWidth, width || 1280, bounds)
      : null;
  const preset = LIST_PRESETS_PX[listWidth as keyof typeof LIST_PRESETS_PX];
  const listCss =
    resizedPx !== null
      ? `${resizedPx}px`
      : preset
        ? `min(${preset}px, calc(100% - 24rem))`
        : listWidth;

  const focusDetail = () => {
    const pane = detailRef.current;
    if (!pane) return;
    const title = pane.querySelector<HTMLElement>(
      "[data-workspace-title], h1, h2, h3",
    );
    const target = title ?? pane;
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus();
  };

  const prevSelection = useRef(selectedId);
  useEffect(() => {
    const before = prevSelection.current;
    prevSelection.current = selectedId;
    const target = paneToFocus(Boolean(before), Boolean(selectedId), narrow);
    if (target === "detail") focusDetail();
    else if (target === "master") {
      const row = before
        ? listRef.current?.querySelector<HTMLElement>(
            `[data-row-id="${CSS.escape(before)}"] [data-row-main]`,
          )
        : null;
      (row ?? listRef.current)?.focus();
    } else if (enterRef.current && before !== selectedId && selectedId) {
      focusDetail();
    }
    enterRef.current = false;
  }, [selectedId, narrow]);

  const ctx: Ctx = {
    label,
    singular: singularOf(label),
    selectedId,
    onSelect,
    panes,
    narrow,
    ids: rowIds,
    asideInline,
    aside: mode === "disclosure" && asideEl ? asideEl : null,
    asideOpen,
    setAsideOpen,
    bottomBar,
    hasShell,
    listId: `${ids}-list`,
    detailId: `${ids}-detail`,
    asidePanelId: `${ids}-aside`,
    listRef,
    detailRef,
    enterRef,
    focusDetail,
  };

  const view = stateToView(state.kind, true, false);
  const frameStyle: CSSProperties = {
    "--workspace-list": listCss,
    paddingBottom: keyboardAware ? kb : undefined,
  } as CSSProperties;

  let body: ReactNode;
  if (view === "skeleton") {
    body = (
      <>
        <span role="status" className="sr-only">
          Loading {label}.
        </span>
        <WorkspaceSkeleton />
      </>
    );
  } else if (view === "error" && state.kind === "error") {
    body = (
      <FramePanel>
        <EmptyState
          size="md"
          tone="error"
          bordered={false}
          icon={TriangleAlertIcon}
          headingLevel="h2"
          live
          title={`Could not load ${label}`}
          description={state.message}
          actions={
            <RetryButton onRetry={state.onRetry} retrying={state.retrying} />
          }
        />
      </FramePanel>
    );
  } else if (view === "empty" && state.kind === "empty") {
    body = (
      <FramePanel>
        <EmptyState
          size="md"
          bordered={false}
          icon={InboxIcon}
          headingLevel="h2"
          title={state.title}
          description={state.description}
          actions={state.actions}
        />
      </FramePanel>
    );
  } else if (
    view === "outcome" &&
    (state.kind === "forbidden" ||
      state.kind === "feature-off" ||
      state.kind === "not-found")
  ) {
    body = (
      <FramePanel>
        <OutcomeState state={state} headingLevel="h2" />
      </FramePanel>
    );
  } else {
    body = (
      <>
        <a href={`#${ctx.listId}`} className={SKIP_LINK}>
          Skip to {label} list
        </a>
        {panes.detail ? (
          <a href={`#${ctx.detailId}`} className={SKIP_LINK}>
            Skip to details
          </a>
        ) : null}
        {listEl}
        {resizable && panes.list && panes.detail ? (
          <Splitter
            value={resizedPx ?? (preset ? Math.min(preset, width - 384) : 320)}
            bounds={bounds}
            containerPx={width}
            measure={() => listRef.current?.getBoundingClientRect().width}
            onChange={(px) => {
              setDragWidth(px);
              writeStored(resizable.storageKey, px);
            }}
            onReset={() => {
              setDragWidth(null);
              writeStored(resizable.storageKey, null);
            }}
          />
        ) : null}
        {detailEl}
        {asideEl && asideInline ? asideEl : null}
        <div role="status" aria-live="polite" className="sr-only">
          {positionAnnouncement(ctx.singular, rowIds, selectedId)}
        </div>
      </>
    );
  }

  return (
    <WorkspaceContext.Provider value={ctx}>
      <div
        data-slot="workspace-layout"
        style={{
          height: height === "fill" ? fillHeight(BOTTOM_CLEARANCE) : height,
        }}
        className={cn(
          "flex min-h-[28rem] w-full min-w-0 flex-col gap-3",
          CONTENT_WIDTH.full,
          !hasShell &&
            height === "fill" &&
            cn("box-border", PAGE_PADDING_Y, PAGE_PADDING_X),
          className,
        )}
      >
        {header ? <div className="shrink-0">{header}</div> : null}
        <div
          ref={frameRef}
          data-view={selectedId ? "detail" : "list"}
          data-narrow={narrow || undefined}
          aria-busy={view === "skeleton" || undefined}
          style={frameStyle}
          className="relative box-border flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-edge bg-surface shadow-[var(--depth-md)]"
        >
          {body}
        </div>
      </div>
    </WorkspaceContext.Provider>
  );
}

const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2 focus-visible:z-30 focus-visible:rounded-md focus-visible:bg-surface focus-visible:px-3 focus-visible:py-1.5 focus-visible:text-sm focus-visible:shadow-[var(--depth-md)] focus-visible:ring-2 focus-visible:ring-ring";

function FramePanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-center overflow-y-auto p-4">
      {children}
    </div>
  );
}

function OutcomeState({
  state,
  headingLevel = "h2",
}: {
  state: { kind: OutcomeKind } & OutcomeCopy;
  headingLevel?: "h2" | "h3";
}) {
  const copy = OUTCOME_COPY[state.kind];
  return (
    <EmptyState
      size="md"
      bordered={false}
      tone={state.kind === "not-found" ? "neutral" : "warning"}
      icon={OUTCOME_ICON[state.kind]}
      headingLevel={headingLevel}
      title={state.title ?? copy.title}
      description={state.description ?? copy.description}
      actions={state.actions}
    />
  );
}

function WorkspaceSkeleton() {
  return (
    <div aria-hidden className="flex min-w-0 flex-1">
      <div
        className="flex min-w-0 shrink-0 flex-col border-r border-edge max-sm:flex-1"
        style={{ width: "var(--workspace-list)" }}
      >
        <div className="shrink-0 border-b border-edge p-3">
          <Skeleton className="h-9 w-full rounded-md" />
        </div>
        <div className="flex flex-1 flex-col divide-y divide-edge overflow-hidden">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-3.5 py-3">
              <Skeleton className="size-8 shrink-0 rounded-md" />
              <div className="grid min-w-0 flex-1 gap-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden min-w-0 flex-1 flex-col sm:flex">
        <div className="shrink-0 border-b border-edge p-3">
          <Skeleton className="h-6 w-1/3" />
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
          <Skeleton className="h-14 w-3/4 rounded-xl" />
          <Skeleton className="ml-auto h-14 w-2/3 rounded-xl" />
          <Skeleton className="h-14 w-1/2 rounded-xl" />
        </div>
        <div className="shrink-0 border-t border-edge p-3">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

function Splitter({
  value,
  bounds,
  containerPx,
  measure,
  onChange,
  onReset,
}: {
  value: number;
  bounds: { min: number; max: number };
  containerPx: number;
  measure(): number | undefined;
  onChange(px: number): void;
  onReset(): void;
}) {
  const start = useRef<{ x: number; width: number } | null>(null);
  const clamp = (px: number) => clampListWidth(px, containerPx, bounds);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = resizeKey(e.key, e.shiftKey, measure() ?? value, bounds);
    if (next === null) return;
    e.preventDefault();
    onChange(clamp(next));
  };
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, width: measure() ?? value };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    onChange(clamp(start.current.width + e.clientX - start.current.x));
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize list"
      aria-valuenow={Math.round(value)}
      aria-valuemin={bounds.min}
      aria-valuemax={bounds.max}
      tabIndex={0}
      data-slot="workspace-splitter"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => {
        start.current = null;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onDoubleClick={onReset}
      className="relative z-10 -mx-px w-2 shrink-0 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-edge hover:after:w-0.5 hover:after:bg-ring focus-visible:after:w-0.5 focus-visible:after:bg-ring"
    />
  );
}

type ListProps = {
  /** Search, filters and view tabs; stays above the scrolling rows. */
  header?: ReactNode;
  /** Selection toolbar; sent to the shell bottom bar on phones when `bottomBar` is `shell`. */
  toolbar?: ReactNode;
  /** Row ids in display order, for `j` and `k` selection and position announcements. */
  ids?: readonly string[];
  className?: string;
  children: ReactNode;
};

function WorkspaceList({
  header,
  toolbar,
  ids = [],
  className,
  children,
}: ListProps) {
  const ctx = useWorkspace("WorkspaceLayout.List");
  const bodyRef = useRef<HTMLDivElement>(null);
  const memory = useRef(new Map<string, number>());
  const visible = ctx.panes.list;

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!visible || !body) return;
    body.scrollTop = scrollMemory.restore(memory.current, "list");
    if (ctx.selectedId) {
      body
        .querySelector<HTMLElement>(
          `[data-row-id="${CSS.escape(ctx.selectedId)}"]`,
        )
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [visible]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!isOwnEvent(e) || isTyping(e.target)) return;
    if (e.key === "Enter") {
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("[data-row-main]")
      ) {
        ctx.enterRef.current = true;
        window.setTimeout(() => {
          ctx.enterRef.current = false;
        }, 0);
      }
      return;
    }
    if (e.key !== "j" && e.key !== "k") return;
    const next = nextSelection(ids, ctx.selectedId, e.key);
    if (!next) return;
    e.preventDefault();
    ctx.onSelect(next);
    requestAnimationFrame(() =>
      bodyRef.current
        ?.querySelector<HTMLElement>(
          `[data-row-id="${CSS.escape(next)}"] [data-row-main]`,
        )
        ?.focus(),
    );
  };

  const useShellBar =
    ctx.bottomBar === "shell" && ctx.hasShell && ctx.narrow && visible;
  const bar = toolbar ? (
    useShellBar ? (
      <AppShell.BottomBar id="workspace-selection" layer="selection">
        {toolbar}
      </AppShell.BottomBar>
    ) : (
      <div className="shrink-0 border-t border-edge p-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]">
        {toolbar}
      </div>
    )
  ) : null;

  return (
    <section
      id={ctx.listId}
      ref={ctx.listRef}
      tabIndex={-1}
      aria-label={`${ctx.label} list`}
      data-slot="workspace-list"
      onKeyDown={onKeyDown}
      hidden={!visible}
      style={{ width: ctx.narrow ? undefined : "var(--workspace-list)" }}
      className={cn(
        "min-h-0 min-w-0 flex-col outline-none",
        visible ? "flex" : "hidden",
        ctx.narrow ? "flex-1" : "shrink-0 border-r border-edge",
        className,
      )}
    >
      <h2 className="sr-only">{ctx.label}</h2>
      {header ? (
        <div className="max-h-[45%] shrink-0 overflow-y-auto border-b border-edge p-2.5">
          {header}
        </div>
      ) : null}
      <div
        ref={bodyRef}
        onScroll={(e) => {
          if (visible) {
            scrollMemory.save(
              memory.current,
              "list",
              e.currentTarget.scrollTop,
            );
          }
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {children}
      </div>
      {bar}
    </section>
  );
}

type DetailProps = {
  /** Title row; use a heading so focus lands on it when an item opens. */
  header?: ReactNode;
  /** Pinned under the scrolling body, such as a composer. */
  footer?: ReactNode;
  /** Placeholder when nothing is selected. */
  empty?: ReactNode;
  /** Item-level state, such as not found or forbidden, shown in place of the body. */
  state?: WorkspaceDetailState;
  /** Accessible name of the Back button on a narrow frame. */
  backLabel?: string;
  className?: string;
  children?: ReactNode;
};

function WorkspaceDetail({
  header,
  footer,
  empty,
  state,
  backLabel,
  className,
  children,
}: DetailProps) {
  const ctx = useWorkspace("WorkspaceLayout.Detail");
  const visible = ctx.panes.detail;
  const selected = ctx.selectedId !== null;
  const aside = ctx.aside;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!isOwnEvent(e)) return;
    if (e.key === "Escape" && ctx.narrow && selected) {
      e.preventDefault();
      ctx.onSelect(null);
      return;
    }
    if (isTyping(e.target) || (e.key !== "[" && e.key !== "]")) return;
    const target = arrowTarget(ctx.ids, ctx.selectedId, e.key, PREV_NEXT_KEYS);
    if (!target) return;
    e.preventDefault();
    ctx.onSelect(target);
  };

  let content: ReactNode;
  if (!selected) {
    content = (
      <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
        {empty ?? (
          <>
            <p className="text-sm font-medium">Nothing selected</p>
            <p className="text-sm text-muted-foreground">
              Select{" "}
              {ctx.singular === ctx.label ? "an item" : `a ${ctx.singular}`} to
              see its details.
            </p>
          </>
        )}
      </div>
    );
  } else if (state?.kind === "loading") {
    content = <DetailSkeleton />;
  } else if (state?.kind === "error") {
    content = (
      <div className="flex h-full items-center justify-center p-4">
        <EmptyState
          size="md"
          tone="error"
          bordered={false}
          icon={TriangleAlertIcon}
          headingLevel="h3"
          live
          title="Could not load details"
          description={state.message}
          actions={
            <RetryButton onRetry={state.onRetry} retrying={state.retrying} />
          }
        />
      </div>
    );
  } else if (state) {
    content = (
      <div className="flex h-full items-center justify-center p-4">
        <OutcomeState state={state} headingLevel="h3" />
      </div>
    );
  } else content = children;

  const showHeader = selected && (header || ctx.narrow || aside);

  return (
    <section
      id={ctx.detailId}
      ref={ctx.detailRef}
      tabIndex={-1}
      aria-label={`Selected ${ctx.singular}`}
      data-slot="workspace-detail"
      hidden={!visible}
      onKeyDown={onKeyDown}
      className={cn(
        "min-h-0 min-w-0 flex-1 flex-col outline-none",
        visible ? "flex" : "hidden",
        className,
      )}
    >
      {showHeader ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-edge px-3 py-2">
          {ctx.narrow ? (
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 shrink-0"
              onClick={() => ctx.onSelect(null)}
            >
              <ArrowLeftIcon aria-hidden />
              {backLabel ?? `Back to ${ctx.label}`}
            </Button>
          ) : null}
          <div className="min-w-0 flex-1 basis-40">{header}</div>
          {aside ? (
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 max-sm:min-h-11"
              aria-expanded={ctx.asideOpen}
              aria-controls={ctx.asidePanelId}
              onClick={() => ctx.setAsideOpen(!ctx.asideOpen)}
            >
              <PanelRightIcon aria-hidden />
              Details
            </Button>
          ) : null}
        </div>
      ) : null}
      {aside && ctx.asideOpen && selected ? (
        <div
          id={ctx.asidePanelId}
          role="region"
          aria-label={aside.props.title}
          className="max-h-[45%] shrink-0 overflow-y-auto border-b border-edge bg-muted/30 p-3"
        >
          {aside.props.children}
        </div>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {content}
      </div>
      {footer && selected && !state ? (
        <div className="shrink-0 border-t border-edge bg-surface p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))]">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3 p-4">
      <Skeleton className="h-14 w-3/4 rounded-xl" />
      <Skeleton className="ml-auto h-14 w-2/3 rounded-xl" />
      <Skeleton className="h-14 w-1/2 rounded-xl" />
    </div>
  );
}

function WorkspaceAside({ title, children, className }: AsideProps) {
  const ctx = useWorkspace("WorkspaceLayout.Aside");
  if (!ctx.asideInline) return null;
  return (
    <aside
      aria-label={title}
      data-slot="workspace-aside"
      className={cn(
        "min-h-0 w-72 shrink-0 overflow-y-auto overscroll-contain border-l border-edge p-4",
        className,
      )}
    >
      {children}
    </aside>
  );
}

export const WorkspaceLayout = Object.assign(WorkspaceRoot, {
  List: WorkspaceList,
  Detail: WorkspaceDetail,
  Aside: WorkspaceAside,
});

export type {
  AsideProps as WorkspaceAsideProps,
  DetailProps as WorkspaceDetailProps,
  ListProps as WorkspaceListProps,
};
