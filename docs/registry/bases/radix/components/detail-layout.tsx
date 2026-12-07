"use client";

import { CompassIcon, TriangleAlertIcon } from "lucide-react";
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  ASIDE_WIDTH,
  asideShouldStick,
  detailAnnouncement,
  type DetailStateKind,
  mobileOrder,
} from "@/registry/bases/radix/components/detail-layout-logic";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  type HeaderAction,
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import {
  SectionTabsNav,
  type SectionTabsNavProps,
} from "@/registry/bases/radix/components/section-tabs-nav";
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

export type DetailState =
  | { kind: "ready" }
  | { kind: "loading" }
  | {
      kind: "error";
      message?: string;
      onRetry?: () => void;
      retrying?: boolean;
    }
  | { kind: "not-found"; label: string; backHref: string }
  | { kind: "forbidden"; requirement?: string }
  | { kind: "feature-off"; feature?: string }
  | { kind: "stale-error"; message?: string; onRetry?: () => void };

export type DetailLayoutProps = {
  header: PageHeaderProps;
  state?: DetailState;
  /** Singular noun for announcements, such as "project". */
  noun?: string;
  width?: ContentWidth;
  asideWidth?: "sm" | "md" | "lg";
  /** Keeps the aside in view while the page scrolls, from lg up. Default on. */
  stickyAside?: boolean;
  /** Keeps the tabs under the app header. Default on. */
  stickyTabs?: boolean;
  /** Card count in the loading skeleton's main column. */
  skeletonMain?: number;
  /** Card count in the loading skeleton's aside. */
  skeletonAside?: number;
  /** `auto` puts the header's primary action in a bottom bar on phones. */
  bottomBar?: "auto" | "none";
  className?: string;
  children?: ReactNode;
};

export type DetailTabsProps = Pick<
  SectionTabsNavProps,
  "items" | "activeKey" | "onNavigate" | "variant"
> & {
  /** Names the tab landmark. Defaults to "Sections". */
  label?: string;
};

export type DetailBannerProps = {
  tone?: "info" | "warning" | "danger";
  children?: ReactNode;
};

export type DetailAsideProps = {
  /** Names the aside landmark. */
  label: string;
  /** Where the aside sits on a phone. */
  placement?: "before" | "after";
  /** Overrides the layout's `stickyAside` for this aside. */
  sticky?: boolean;
  children?: ReactNode;
};

function Tabs(_props: DetailTabsProps): null {
  return null;
}
function Banner(_props: DetailBannerProps): null {
  return null;
}
function Main(_props: { children?: ReactNode }): null {
  return null;
}
function Aside(_props: DetailAsideProps): null {
  return null;
}

const DESKTOP = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const mql = window.matchMedia(DESKTOP);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => true,
  );
}

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const BANNER_TONE = {
  info: "info",
  warning: "warning",
  danger: "error",
} as const;

function findPart<P>(
  nodes: ReactElement[],
  part: (props: P) => null,
): ReactElement<P> | undefined {
  return nodes.find((n) => n.type === part) as ReactElement<P> | undefined;
}

function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="grid gap-3 rounded-lg border border-edge bg-surface p-4">
      <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          className={cn(
            "h-4 motion-reduce:animate-none",
            i % 2 ? "w-3/4" : "w-full",
          )}
        />
      ))}
    </div>
  );
}

function PrimaryBarButton({ action }: { action: HeaderAction }) {
  const Icon = action.icon;
  const reason =
    typeof action.disabled === "string" ? action.disabled : undefined;
  const content = (
    <>
      {Icon ? <Icon aria-hidden /> : null}
      {action.label}
    </>
  );
  if (action.href && !action.disabled) {
    return (
      <Button asChild className="h-11 w-full">
        <a href={action.href}>{content}</a>
      </Button>
    );
  }
  return (
    <ReasonButton
      type="button"
      reason={reason}
      disabled={action.disabled === true}
      onClick={action.onSelect}
      className="h-11 w-full"
    >
      {content}
    </ReasonButton>
  );
}

function StatePanel({
  state,
  noun,
}: {
  state: Exclude<DetailState, { kind: "ready" | "loading" | "stale-error" }>;
  noun: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const heading = ref.current?.querySelector<HTMLElement>(
      "h2, [data-slot=empty-title]",
    );
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [state.kind]);

  if (state.kind === "forbidden" || state.kind === "feature-off") {
    return (
      <div ref={ref}>
        <AccessGate
          allowed={false}
          mode="panel"
          reason={
            state.kind === "feature-off" ? "feature-off" : "no-permission"
          }
          requirement={
            state.kind === "forbidden" ? state.requirement : state.feature
          }
        >
          {null}
        </AccessGate>
      </div>
    );
  }
  if (state.kind === "not-found") {
    return (
      <div ref={ref} className="mx-auto w-full max-w-xl">
        <EmptyState
          size="md"
          headingLevel="h2"
          icon={CompassIcon}
          title={`This ${noun} does not exist`}
          description="The link may be old, or it was removed."
          actions={
            <Button asChild variant="outline">
              <a href={state.backHref}>Go back</a>
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <div ref={ref} className="mx-auto w-full max-w-xl">
      <EmptyState
        size="md"
        headingLevel="h2"
        icon={TriangleAlertIcon}
        tone="error"
        title={`Could not load this ${noun}`}
        description={state.message ?? "Try again in a moment."}
        actions={
          state.onRetry ? (
            <Button
              type="button"
              onClick={state.retrying ? undefined : state.onRetry}
              aria-disabled={state.retrying || undefined}
            >
              {state.retrying ? "Retrying" : "Retry"}
            </Button>
          ) : undefined
        }
      />
    </div>
  );
}

function DetailLayoutRoot({
  header,
  state = { kind: "ready" },
  noun = "record",
  width = "wide",
  asideWidth = "md",
  stickyAside = true,
  stickyTabs = true,
  skeletonMain = 3,
  skeletonAside = 2,
  bottomBar = "auto",
  className,
  children,
}: DetailLayoutProps) {
  const { hasShell } = useAppShell();
  const isDesktop = useIsDesktop();
  const parts = Children.toArray(children).filter(isValidElement);
  const tabs = findPart<DetailTabsProps>(parts, Tabs)?.props;
  const banners = parts.filter(
    (p) => p.type === Banner,
  ) as ReactElement<DetailBannerProps>[];
  const main = findPart<{ children?: ReactNode }>(parts, Main)?.props;
  const aside = findPart<DetailAsideProps>(parts, Aside)?.props;

  const kind: DetailStateKind = state.kind;
  const ready = kind === "ready" || kind === "stale-error";
  const loading = kind === "loading";

  const tabsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const asideInnerRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  const showTabs = Boolean(tabs) && (ready || loading);
  const showAside = Boolean(aside) && ready;
  const hasAsideNode = Boolean(aside) && (ready || loading);
  const wantStick = (aside?.sticky ?? stickyAside) && isDesktop;

  useBeforePaint(() => {
    const el = tabsRef.current;
    const root = rootRef.current;
    if (!el || !root) return;
    const write = () =>
      root.style.setProperty(
        "--detail-tabs-h",
        stickyTabs ? `${el.offsetHeight}px` : "0px",
      );
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--detail-tabs-h");
    };
  }, [showTabs, stickyTabs]);

  useBeforePaint(() => {
    const inner = asideInnerRef.current;
    const probe = probeRef.current;
    if (!inner || !probe || !wantStick) {
      setStuck(false);
      return;
    }
    const measure = () =>
      setStuck(
        asideShouldStick({
          asideHeight: inner.offsetHeight,
          viewportHeight: window.innerHeight,
          topOffset: probe.getBoundingClientRect().top,
        }),
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [wantStick, hasAsideNode, showTabs, stickyTabs]);

  const primary =
    header.primary && !header.primary.hidden ? header.primary : undefined;
  const barPrimary =
    bottomBar === "auto" && ready && !isDesktop ? primary : undefined;

  let headerProps: PageHeaderProps = { ...header, stickyAction: undefined };
  if (barPrimary) headerProps = { ...headerProps, primary: undefined };
  if (loading) headerProps = { ...headerProps, loading: true };
  if (kind === "not-found") {
    headerProps = {
      title: state.kind === "not-found" ? state.label : header.title,
      back: header.back,
      eyebrow: header.eyebrow,
    };
  } else if (!ready && !loading) {
    headerProps = {
      title: header.title,
      back: header.back,
      eyebrow: header.eyebrow,
    };
  }

  const order = mobileOrder(aside?.placement);
  const asideFirst = order[0] === "aside";
  const announcement = detailAnnouncement(kind, noun);

  const mainNode = (
    <div
      id="detail-main"
      tabIndex={-1}
      data-slot="detail-layout-main"
      aria-busy={loading || undefined}
      className={cn(
        "grid min-w-0 content-start outline-none lg:col-start-1 lg:row-start-1",
        PAGE_GAP,
      )}
    >
      {loading
        ? Array.from({ length: skeletonMain }, (_, i) => (
            <CardSkeleton key={i} lines={i === 0 ? 5 : 3} />
          ))
        : main?.children}
    </div>
  );

  const asideNode =
    aside && (ready || loading) ? (
      <aside
        id="detail-aside"
        tabIndex={-1}
        aria-label={aside.label}
        data-slot="detail-layout-aside"
        data-stuck={stuck || undefined}
        style={
          stuck
            ? { top: stickyTop("var(--detail-tabs-h, 0px) + 1rem") }
            : undefined
        }
        className={cn(
          "min-w-0 lg:col-start-2 lg:row-start-1",
          stuck && "lg:sticky lg:self-start",
        )}
      >
        <div ref={asideInnerRef} className={cn("grid", PAGE_GAP)}>
          {loading
            ? Array.from({ length: skeletonAside }, (_, i) => (
                <CardSkeleton key={i} lines={3} />
              ))
            : aside.children}
        </div>
      </aside>
    ) : null;

  return (
    <div
      ref={rootRef}
      data-slot="detail-layout"
      data-state={kind}
      className={cn(
        "relative mx-auto grid w-full min-w-0 content-start",
        CONTENT_WIDTH[width],
        PAGE_GAP,
        !hasShell && [PAGE_PADDING_X, PAGE_PADDING_Y],
        className,
      )}
    >
      {!hasShell ? (
        <div className="sr-only focus-within:not-sr-only focus-within:flex focus-within:gap-3">
          <a href="#detail-main" className="underline">
            Skip to main content
          </a>
          {showAside || (loading && aside) ? (
            <a href="#detail-aside" className="underline">
              Skip to details
            </a>
          ) : null}
        </div>
      ) : null}
      <div role="status" className="sr-only">
        {announcement}
      </div>
      <PageHeader {...headerProps} />
      {showTabs && tabs ? (
        <div
          ref={tabsRef}
          data-slot="detail-layout-tabs"
          style={stickyTabs ? { top: stickyTop() } : undefined}
          className={cn("bg-background", stickyTabs && "sticky z-20")}
        >
          <SectionTabsNav
            aria-label={tabs.label ?? "Sections"}
            items={tabs.items}
            activeKey={tabs.activeKey}
            onNavigate={tabs.onNavigate}
            variant={tabs.variant}
          />
        </div>
      ) : null}
      {kind === "stale-error" && state.kind === "stale-error" ? (
        <Callout
          tone="warning"
          title="Could not refresh"
          action={
            state.onRetry ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={state.onRetry}
              >
                Retry
              </Button>
            ) : undefined
          }
        >
          {state.message ?? "Showing the last loaded data."}
        </Callout>
      ) : null}
      {ready
        ? banners.map((b, i) => (
            <Callout key={i} tone={BANNER_TONE[b.props.tone ?? "info"]}>
              {b.props.children}
            </Callout>
          ))
        : null}
      {ready || loading ? (
        <div
          data-slot="detail-layout-grid"
          className={cn(
            "grid min-w-0",
            PAGE_GAP,
            showAside || (loading && aside) ? ASIDE_WIDTH[asideWidth] : "",
          )}
        >
          {asideFirst ? asideNode : null}
          {mainNode}
          {asideFirst ? null : asideNode}
          <div
            ref={probeRef}
            aria-hidden
            style={{
              top: stickyTop("var(--detail-tabs-h, 0px) + 1rem"),
            }}
            className="pointer-events-none invisible fixed h-0 w-0"
          />
        </div>
      ) : (
        <div
          id="detail-main"
          data-slot="detail-layout-main"
          tabIndex={-1}
          className="outline-none"
        >
          <StatePanel
            state={
              state as Exclude<
                DetailState,
                { kind: "ready" | "loading" | "stale-error" }
              >
            }
            noun={noun}
          />
        </div>
      )}
      {barPrimary ? (
        <AppShell.BottomBar id="detail-primary" layer="action">
          <PrimaryBarButton action={barPrimary} />
        </AppShell.BottomBar>
      ) : null}
    </div>
  );
}

export const DetailLayout = Object.assign(DetailLayoutRoot, {
  Tabs,
  Banner,
  Main,
  Aside,
});
