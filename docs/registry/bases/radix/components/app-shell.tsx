"use client";

import {
  AlertTriangleIcon,
  CompassIcon,
  InboxIcon,
  LockIcon,
  PowerOffIcon,
} from "lucide-react";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import {
  announcement,
  type BarEntry,
  type BarLayer,
  barsReducer,
  freshMessage,
  initialBars,
  orderBars,
  routeFocusKey,
  shouldWriteVar,
  totalHeight,
} from "@/registry/bases/radix/components/app-shell-logic";
import {
  AppSidebar,
  type AppSidebarProps,
  AppSidebarTrigger,
  SkipToContent,
} from "@/registry/bases/radix/components/app-sidebar";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  type ContentWidth,
  LAYOUT_VARS,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export {
  parseCollapsedCookie,
  serializeCollapsedCookie,
} from "@/registry/bases/radix/components/app-shell-logic";
export type {
  BarEntry,
  BarLayer,
} from "@/registry/bases/radix/components/app-shell-logic";
export {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  fillHeight,
  LAYOUT_VARS,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type ShellStateKind =
  | "loading"
  | "error"
  | "forbidden"
  | "not-found"
  | "feature-off"
  | "empty";

export type ShellStateProps = {
  kind: ShellStateKind;
  title?: string;
  description?: ReactNode;
  /** Shows a Retry button on the error state. */
  onRetry?: () => void;
  /** Extra actions, such as a link home or a request-access button. */
  action?: ReactNode;
  /** Page header kept above the panel, so the title survives the state. */
  header?: ReactNode;
};

export type ShellStatus = Omit<ShellStateProps, "header"> & {
  header?: ReactNode;
};

export type AppShellState = {
  hasShell: boolean;
  collapsed: boolean;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
};

type Internal = AppShellState & {
  setCollapsed: (collapsed: boolean) => void;
  rootRef: RefObject<HTMLDivElement | null>;
  appName: string;
  contained: boolean;
  register: (bar: BarEntry<HTMLElement>) => () => void;
};

const ShellContext = createContext<Internal | null>(null);

const FALLBACK: AppShellState = {
  hasShell: false,
  collapsed: false,
  mobileNavOpen: false,
  setMobileNavOpen: () => {},
};

/** Reads the shell state; `hasShell` is false outside an AppShell. */
export function useAppShell(): AppShellState {
  const ctx = useContext(ShellContext);
  if (!ctx) return FALLBACK;
  return {
    hasShell: true,
    collapsed: ctx.collapsed,
    mobileNavOpen: ctx.mobileNavOpen,
    setMobileNavOpen: ctx.setMobileNavOpen,
  };
}

/** Low-level bottom bar registration; `AppShell.BottomBar` uses it. */
export function useBottomBar(): {
  register: (bar: BarEntry<HTMLElement>) => () => void;
} {
  const ctx = useContext(ShellContext);
  return { register: ctx?.register ?? (() => () => {}) };
}

function useMeasuredVar(ref: RefObject<HTMLElement | null>, name: string) {
  useBeforePaint(() => {
    const target = ref.current;
    const root = target?.closest<HTMLElement>("[data-slot=app-shell]");
    if (!target || !root) return;
    let prev: number | null = null;
    const write = () => {
      const h = target.getBoundingClientRect().height;
      if (!shouldWriteVar(prev, h)) return;
      prev = h;
      root.style.setProperty(name, `${h}px`);
    };
    write();
    const ro = new ResizeObserver(write);
    ro.observe(target);
    return () => {
      ro.disconnect();
      root.style.removeProperty(name);
    };
  }, [name, ref]);
}

export type AppShellProps = {
  /** Collapsed state read on the server, such as from a cookie, so the first paint is right. */
  defaultCollapsed?: boolean;
  /** Called on toggle; write the cookie here with `serializeCollapsedCookie`. */
  onCollapsedChange?: (collapsed: boolean) => void;
  skipLabel?: string;
  /** Name of the app, appended to the route announcement. */
  appName?: string;
  /** Non-sticky strip above the header. */
  banner?: ReactNode;
  /** Fills a fixed-height parent and scrolls itself, with bars kept inside it. For previews and embedded frames. */
  contained?: boolean;
  className?: string;
  children: ReactNode;
};

const ROOT_VARS = cn(
  "[--app-bottom-bar-height:0px] [--app-header-height:3.5rem] [--app-sidebar-width:0px] [--app-subnav-height:0px]",
  "md:has-[[data-slot=app-shell-sidebar]]:[--app-sidebar-width:220px] md:has-[[data-slot=app-shell-sidebar]]:data-[sidebar=collapsed]:[--app-sidebar-width:3.5rem]",
);

function BottomStack({
  bars,
  stackRef,
}: {
  bars: BarEntry<HTMLElement>[];
  stackRef: RefObject<HTMLDivElement | null>;
}) {
  const count = bars.length;

  useBeforePaint(() => {
    const wrap = stackRef.current;
    if (!wrap) return;
    bars.forEach((bar, i) => {
      if (wrap.children[i] !== bar.node) {
        wrap.insertBefore(bar.node, wrap.children[i] ?? null);
      }
    });
    while (wrap.children.length > bars.length) {
      wrap.lastElementChild?.remove();
    }
  }, [bars, stackRef]);

  useBeforePaint(() => {
    const wrap = stackRef.current;
    const root = wrap?.closest<HTMLElement>("[data-slot=app-shell]");
    if (!wrap || !root) return;
    let prev: number | null = null;
    const write = () => {
      const h = totalHeight(
        Array.from(wrap.children).map((c) => c.getBoundingClientRect().height),
      );
      if (!shouldWriteVar(prev, h)) return;
      prev = h;
      root.style.setProperty(LAYOUT_VARS.bottomBarHeight, `${h}px`);
    };
    write();
    const ro = new ResizeObserver(write);
    ro.observe(wrap);
    for (const child of Array.from(wrap.children)) ro.observe(child);
    return () => {
      ro.disconnect();
      root.style.removeProperty(LAYOUT_VARS.bottomBarHeight);
    };
  }, [bars, stackRef]);

  return (
    <div
      data-slot="app-shell-bottom-stack"
      hidden={count === 0}
      className={cn(
        "pointer-events-none fixed right-0 bottom-0 left-[var(--app-sidebar-width)] z-[45]",
        PAGE_PADDING_X,
      )}
    >
      <div
        ref={stackRef}
        className={cn(
          "pointer-events-auto mx-auto flex w-full flex-col-reverse bg-surface pb-[env(safe-area-inset-bottom,0px)]",
          CONTENT_WIDTH.wide,
        )}
      />
    </div>
  );
}

function AppShellRoot({
  defaultCollapsed = false,
  onCollapsedChange,
  skipLabel = "Skip to content",
  appName = "",
  banner,
  contained = false,
  className,
  children,
}: AppShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsedState] = useState(defaultCollapsed);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [{ bars }, dispatch] = useReducer(
    barsReducer<HTMLElement>,
    initialBars<HTMLElement>(),
  );

  const setCollapsed = useCallback(
    (value: boolean) => {
      setCollapsedState(value);
      onCollapsedChange?.(value);
    },
    [onCollapsedChange],
  );
  const register = useCallback((bar: BarEntry<HTMLElement>) => {
    dispatch({ type: "register", bar });
    return () => dispatch({ type: "unregister", id: bar.id });
  }, []);

  const value = useMemo<Internal>(
    () => ({
      hasShell: true,
      collapsed,
      mobileNavOpen,
      setMobileNavOpen,
      setCollapsed,
      rootRef,
      appName,
      contained,
      register,
    }),
    [collapsed, mobileNavOpen, setCollapsed, appName, contained, register],
  );
  const ordered = useMemo(() => orderBars(bars), [bars]);

  const frame = (
    <>
      <SkipToContent>{skipLabel}</SkipToContent>
      <div
        data-slot="app-shell-column"
        className="flex min-h-full min-w-0 flex-1 flex-col md:pl-[var(--app-sidebar-width)] motion-safe:md:transition-[padding] motion-safe:md:duration-[var(--dur-base)]"
      >
        {banner ? <div data-slot="app-shell-banner">{banner}</div> : null}
        {children}
      </div>
    </>
  );

  return (
    <ShellContext.Provider value={value}>
      <div
        ref={rootRef}
        data-slot="app-shell"
        data-sidebar={collapsed ? "collapsed" : "expanded"}
        data-contained={contained || undefined}
        className={cn(
          "relative flex bg-background text-foreground",
          ROOT_VARS,
          contained
            ? "h-full [transform:translateZ(0)] overflow-hidden"
            : "min-h-dvh",
          className,
        )}
      >
        {contained ? (
          <div
            data-slot="app-shell-scroll"
            className="flex h-full min-w-0 flex-1 items-start overflow-auto"
          >
            {frame}
          </div>
        ) : (
          frame
        )}
        <BottomStack bars={ordered} stackRef={stackRef} />
      </div>
    </ShellContext.Provider>
  );
}

export type AppShellSidebarProps = Omit<
  AppSidebarProps,
  | "collapsed"
  | "defaultCollapsed"
  | "onCollapsedChange"
  | "persistKey"
  | "mobileOpen"
  | "onMobileOpenChange"
>;

function ShellSidebar(props: AppShellSidebarProps) {
  const ctx = useContext(ShellContext);
  return (
    <aside
      data-slot="app-shell-sidebar"
      className="fixed inset-y-0 left-0 z-30 hidden md:block"
      style={{ width: "var(--app-sidebar-width)" }}
    >
      <AppSidebar
        {...props}
        collapsed={ctx?.collapsed}
        onCollapsedChange={ctx?.setCollapsed}
        mobileOpen={ctx?.mobileNavOpen}
        onMobileOpenChange={ctx?.setMobileNavOpen}
      />
    </aside>
  );
}

export type AppShellHeaderProps = {
  /** Left side, usually `AppShell.NavTrigger` and a title or switcher. */
  start?: ReactNode;
  /** Search trigger or field; wraps to its own row on a phone. */
  search?: ReactNode;
  /** Right side, such as actions and the user menu. */
  end?: ReactNode;
  "aria-label"?: string;
  className?: string;
};

function ShellHeader({
  start,
  search,
  end,
  "aria-label": ariaLabel,
  className,
}: AppShellHeaderProps) {
  const ref = useRef<HTMLElement>(null);
  useMeasuredVar(ref, LAYOUT_VARS.headerHeight);
  return (
    <header
      ref={ref}
      aria-label={ariaLabel}
      data-slot="app-shell-header"
      className={cn(
        "sticky top-0 z-50 flex min-h-14 flex-wrap items-center gap-x-2 gap-y-2 border-b border-edge bg-background px-3 py-2 sm:px-4 lg:px-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 md:flex-none">
        {start}
      </div>
      {search ? (
        <div className="order-last basis-full md:order-none md:max-w-sm md:flex-1 md:basis-auto">
          {search}
        </div>
      ) : null}
      <div className="ml-auto flex shrink-0 items-center gap-1.5">{end}</div>
    </header>
  );
}

function NavTrigger(props: Parameters<typeof AppSidebarTrigger>[0]) {
  const { setMobileNavOpen } = useAppShell();
  return (
    <AppSidebarTrigger
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        setMobileNavOpen(true);
      }}
    />
  );
}

function ShellSubnav({
  children,
  className,
  "aria-label": ariaLabel = "Section",
}: {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useMeasuredVar(ref, LAYOUT_VARS.subnavHeight);
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-slot="app-shell-subnav"
      style={{ top: stickyTop("0px", ["headerHeight"]) }}
      className={cn(
        "sticky z-40 overflow-x-auto border-b border-edge bg-background px-3 sm:px-4 lg:px-6",
        className,
      )}
    >
      {children}
    </nav>
  );
}

export type AppShellMainProps = {
  width?: ContentWidth;
  /** Path of the current route. A new path scrolls to the top, moves focus to the heading and announces the title. */
  routeKey?: string;
  /** Page title for the route announcement. */
  title?: string;
  /** Shows a page-level state in place of the children. */
  status?: ShellStatus;
  className?: string;
  children?: ReactNode;
};

function ShellMain({
  width = "wide",
  routeKey,
  title,
  status,
  className,
  children,
}: AppShellMainProps) {
  const ctx = useContext(ShellContext);
  const ref = useRef<HTMLElement>(null);
  const prevKey = useRef<string | null>(null);
  const [message, setMessage] = useState("");
  const setMobileNavOpen = ctx?.setMobileNavOpen;
  const rootRef = ctx?.rootRef;
  const appName = ctx?.appName ?? "";
  const contained = ctx?.contained ?? false;

  useEffect(() => {
    const prev = prevKey.current;
    prevKey.current = routeKey ?? null;
    if (routeKey === undefined || !routeFocusKey(prev, routeKey)) return;
    setMobileNavOpen?.(false);
    if (!contained) window.scrollTo({ top: 0 });
    rootRef?.current
      ?.querySelector<HTMLElement>("[data-slot=app-shell-scroll]")
      ?.scrollTo({ top: 0 });
    const main = ref.current;
    const target = main?.querySelector<HTMLElement>("h1") ?? main;
    if (target) {
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    setMessage((prevMessage) =>
      freshMessage(prevMessage, announcement(title, appName)),
    );
    // The title is read once per route change; a later title edit stays silent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  return (
    <main
      ref={ref}
      id="main-content"
      tabIndex={-1}
      data-slot="app-shell-main"
      style={{
        paddingBottom: BOTTOM_CLEARANCE,
        scrollMarginTop: stickyTop(),
      }}
      className="min-w-0 flex-1 outline-none"
    >
      <div role="status" className="sr-only">
        {message}
      </div>
      <div
        className={cn(
          "mx-auto w-full",
          CONTENT_WIDTH[width],
          PAGE_PADDING_X,
          PAGE_PADDING_Y,
          className,
        )}
      >
        {status ? <ShellState {...status} /> : children}
      </div>
    </main>
  );
}

const STATE_COPY: Record<
  Exclude<ShellStateKind, "loading">,
  {
    title: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
  }
> = {
  error: {
    title: "Something went wrong",
    description: "The page could not be loaded. Try again in a moment.",
    icon: AlertTriangleIcon,
  },
  forbidden: {
    title: "You do not have access",
    description: "Ask an owner to give you access to this page.",
    icon: LockIcon,
  },
  "not-found": {
    title: "Page not found",
    description: "The page may have moved or been removed.",
    icon: CompassIcon,
  },
  "feature-off": {
    title: "This feature is off",
    description: "An admin can turn it on in settings.",
    icon: PowerOffIcon,
  },
  empty: {
    title: "Nothing here yet",
    description: "There is nothing to show.",
    icon: InboxIcon,
  },
};

function LoadingState({ header }: { header?: ReactNode }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      data-slot="app-shell-state"
      data-kind="loading"
      className="grid gap-4 lg:gap-6"
    >
      {header ?? (
        <div className="grid gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
      )}
      <div className="flex gap-2">
        <Skeleton className="h-9 w-56 max-w-full" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="grid gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-full" />
        ))}
      </div>
    </div>
  );
}

function ShellState({
  kind,
  title,
  description,
  onRetry,
  action,
  header,
}: ShellStateProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (kind === "loading") return;
    const heading = ref.current?.querySelector<HTMLElement>(
      "[data-slot=empty-title]",
    );
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [kind]);

  if (kind === "loading") return <LoadingState header={header} />;
  const copy = STATE_COPY[kind];
  const actions =
    onRetry || action ? (
      <>
        {kind === "error" && onRetry ? (
          <Button type="button" onClick={onRetry}>
            Retry
          </Button>
        ) : null}
        {action}
      </>
    ) : undefined;
  return (
    <div
      className="grid gap-4 lg:gap-6"
      data-slot="app-shell-state"
      data-kind={kind}
    >
      {header}
      <div
        ref={ref}
        role={kind === "error" ? "alert" : undefined}
        className={cn("mx-auto w-full", CONTENT_WIDTH.form)}
      >
        <EmptyState
          size="md"
          headingLevel={header ? "h2" : "h1"}
          icon={copy.icon}
          tone={kind === "error" ? "error" : "neutral"}
          title={title ?? copy.title}
          description={description ?? copy.description}
          actions={actions}
        />
      </div>
    </div>
  );
}

export type AppShellBottomBarProps = {
  /** Stable id; a second bar with the same id replaces the first. */
  id: string;
  /** Stack position from the bottom edge: action, then save, then selection. */
  layer: BarLayer;
  children: ReactNode;
};

const BAR_CLASS =
  "border-t border-edge p-2 empty:hidden motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2";

function ShellBar({ id, layer, children }: AppShellBottomBarProps) {
  const { register } = useBottomBar();
  const [node, setNode] = useState<HTMLElement | null>(null);

  useBeforePaint(() => {
    const el = document.createElement("div");
    el.dataset.slot = "app-shell-bar";
    el.className = BAR_CLASS;
    setNode(el);
  }, []);

  useBeforePaint(() => {
    if (!node) return;
    node.setAttribute("data-layer", layer);
    node.setAttribute("data-bar-id", id);
    return register({ id, layer, node });
  }, [node, id, layer, register]);

  return node ? createPortal(children, node) : null;
}

function FallbackBar({ id, layer, children }: AppShellBottomBarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useBeforePaint(() => {
    const el = ref.current;
    const host = (el?.offsetParent as HTMLElement | null) ?? null;
    if (!el || !host) return;
    let prev: number | null = null;
    const write = () => {
      const h = el.getBoundingClientRect().height;
      if (!shouldWriteVar(prev, h)) return;
      prev = h;
      host.style.setProperty(LAYOUT_VARS.bottomBarHeight, `${h}px`);
    };
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      host.style.removeProperty(LAYOUT_VARS.bottomBarHeight);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-slot="app-shell-bar"
      data-layer={layer}
      data-bar-id={id}
      className={cn(
        BAR_CLASS,
        "sticky bottom-0 z-20 bg-surface pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]",
      )}
    >
      {children}
    </div>
  );
}

function ShellBottomBar(props: AppShellBottomBarProps) {
  const { hasShell } = useAppShell();
  return hasShell ? <ShellBar {...props} /> : <FallbackBar {...props} />;
}

export const AppShell = Object.assign(AppShellRoot, {
  Sidebar: ShellSidebar,
  Header: ShellHeader,
  NavTrigger,
  Subnav: ShellSubnav,
  Main: ShellMain,
  State: ShellState,
  BottomBar: ShellBottomBar,
});
