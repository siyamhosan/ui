"use client";

import {
  CircleAlertIcon,
  CircleCheckIcon,
  SearchXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import {
  Children,
  type ComponentProps,
  createContext,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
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
  asideOrder,
  type AsidePlacement,
  barState,
  type EditorSection,
  issueCounts,
  resolveState,
  scrollMargin,
  shouldGuardLeave,
  visibleSections,
} from "@/registry/bases/radix/components/editor-layout-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  ErrorSummary,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary";
import {
  dirtySummary,
  isSaveShortcut,
} from "@/registry/bases/radix/components/leave-guard-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { PageHeader } from "@/registry/bases/radix/components/page-header";
import {
  pickActive,
  STATUS_TEXT,
} from "@/registry/bases/radix/components/scroll-spy-nav-logic";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  type BarBlocker,
  UnsavedBar,
} from "@/registry/bases/radix/components/unsaved-bar";
import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import {
  ViewSkeleton,
  ViewState,
} from "@/registry/bases/radix/components/view-state";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  type ContentWidth,
  PAGE_GAP,
  PAGE_PADDING_X,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { SaveIssue } from "@/registry/bases/radix/components/error-summary";
export type { BarBlocker } from "@/registry/bases/radix/components/unsaved-bar";
export type { EditorSection } from "@/registry/bases/radix/components/editor-layout-logic";

export type EditorState =
  | { kind: "ready" }
  | { kind: "loading" }
  | { kind: "error"; message: string; onRetry(): void; retrying?: boolean }
  | { kind: "not-found"; action?: { label: string; href: string } }
  | { kind: "forbidden"; requirement?: string; request?: () => void }
  | {
      kind: "feature-off";
      description?: ReactNode;
      action?: { label: string; href: string };
    };

export type EditorLayoutProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Back link shown in the header. */
  back?: { href: string; label: string };
  /** Badges next to the title; hidden in create mode. */
  status?: ReactNode;
  meta?: readonly ReactNode[];
  mode?: "create" | "edit";
  /** Shows the reason in a banner, hides Save and disables the sections. */
  readOnly?: { reason: ReactNode } | false;
  dirty: boolean;
  dirtyCount?: number;
  saving?: boolean;
  /** True after a successful save, so the redirect that follows is not held back. */
  saved?: boolean;
  onSave(): void;
  onDiscard(): void;
  saveLabel?: string;
  blockers?: readonly BarBlocker[];
  issues?: readonly SaveIssue[];
  /** Change on each failed save to pull focus back to the error summary. */
  issuesFocusKey?: number | string;
  /** Jump links and their order; `fieldIds` or an id prefix ties issues to a section. */
  sections: readonly EditorSection[];
  /** Phone order of the aside; on desktop it is always the end column. */
  asidePlacement?: AsidePlacement;
  width?: ContentWidth;
  state?: EditorState;
  /** Keeps the bar fixed under the app header on desktop. Default true. */
  stickyHeader?: boolean;
  children: ReactNode;
};

type Ctx = {
  readOnly: boolean;
  desktop: boolean;
  counts: Record<string, number>;
  hidden: ReadonlySet<string>;
  placement: AsidePlacement;
};

const EditorContext = createContext<Ctx>({
  readOnly: false,
  desktop: true,
  counts: {},
  hidden: new Set(),
  placement: "after",
});

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}

const BAR_TOP = stickyTop();
const ASIDE_TOP = `calc(${stickyTop()} + var(--editor-bar-height, 0px) + 1.5rem)`;
const SECTION_MARGIN =
  "scroll-mt-[calc(var(--app-header-height,0px)+var(--app-subnav-height,0px)+var(--editor-bar-height,0px)+8px)]";

const STATUS_ICON = {
  error: { Icon: CircleAlertIcon, tone: "text-[color:var(--danger)]" },
  warning: { Icon: TriangleAlertIcon, tone: "text-[color:var(--warning)]" },
  done: { Icon: CircleCheckIcon, tone: "text-[color:var(--success)]" },
} as const;

function findScrollRoot(el: HTMLElement | null): HTMLElement | null {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    if (node.dataset.slot === "app-shell-scroll") return node;
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
  }
  return null;
}

type NavItem = {
  id: string;
  label: string;
  status?: "error" | "warning" | "done";
};

function SectionNav({
  items,
  loading,
  rootRef,
  navRef,
  barRef,
  desktop,
  stickyHeader,
  pad,
}: {
  items: readonly NavItem[];
  loading: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  navRef: RefObject<HTMLDivElement | null>;
  barRef: RefObject<HTMLDivElement | null>;
  desktop: boolean;
  stickyHeader: boolean;
  pad: string;
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const key = items.map((i) => i.id).join("|");

  useEffect(() => {
    if (loading || !key) return;
    const ids = key.split("|");
    const root = findScrollRoot(rootRef.current);
    const scroller: HTMLElement | Window = root ?? window;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = desktop ? barRef.current : navRef.current;
      const rootTop = root ? root.getBoundingClientRect().top : 0;
      const top = el ? Number.parseFloat(getComputedStyle(el).top) || 0 : 0;
      const offset = scrollMargin(
        stickyHeader ? top + (el?.getBoundingClientRect().height ?? 0) : 0,
        12,
      );
      const rects = ids.flatMap((id) => {
        const target = document.getElementById(id);
        if (!target) return [];
        const rect = target.getBoundingClientRect();
        return [{ id, top: rect.top - rootTop, bottom: rect.bottom - rootTop }];
      });
      const atEnd = root
        ? root.scrollTop > 0 &&
          root.scrollTop + root.clientHeight >= root.scrollHeight - 2
        : window.scrollY > 0 &&
          window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 2;
      const picked = pickActive(rects, offset, atEnd);
      if (picked) setActive(picked);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      scroller.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, loading, desktop, stickyHeader, rootRef, navRef, barRef]);

  if (!loading && items.length < 2) return null;

  return (
    <div
      ref={navRef}
      data-slot="editor-layout-nav"
      className={cn(
        "border-b border-edge bg-background py-2 lg:border-b-0 lg:py-0 lg:pt-1",
        pad,
        stickyHeader && "max-lg:sticky max-lg:z-30",
      )}
      style={stickyHeader ? { top: BAR_TOP } : undefined}
    >
      {loading ? (
        <div aria-hidden className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>
      ) : (
        <nav aria-label="Sections">
          <ul className="flex gap-1 overflow-x-auto pb-1">
            {items.map((item) => {
              const current = item.id === active;
              return (
                <li key={item.id} className="shrink-0">
                  <a
                    href={`#${item.id}`}
                    aria-current={current ? "location" : undefined}
                    onClick={() => setActive(item.id)}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-sm whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      current
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                    {item.status ? (
                      <>
                        {(() => {
                          const { Icon, tone } = STATUS_ICON[item.status];
                          return (
                            <Icon
                              aria-hidden
                              className={cn("size-3.5", tone)}
                            />
                          );
                        })()}
                        <span className="sr-only">
                          ({STATUS_TEXT[item.status]})
                        </span>
                      </>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

function Banner({ children }: { children: ReactNode }) {
  return (
    <div data-slot="editor-layout-banner" className="pb-3">
      {children}
    </div>
  );
}

function Section({ id, ...props }: ComponentProps<typeof SectionCard>) {
  const ctx = useContext(EditorContext);
  if (ctx.hidden.has(id)) return null;
  const count = ctx.counts[id] ?? 0;
  return (
    <SectionCard
      id={id}
      hasError={count > 0}
      errorTotal={count || undefined}
      disabled={ctx.readOnly}
      {...props}
      className={cn(SECTION_MARGIN, props.className)}
    />
  );
}

function Aside({
  label,
  summaryLabel = "Summary",
  className,
  children,
}: {
  /** Accessible name of the aside landmark. */
  label: string;
  /** Title of the collapsible shown on phones when the aside comes first. */
  summaryLabel?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const { desktop, placement } = useContext(EditorContext);
  if (desktop) {
    return (
      <aside
        aria-label={label}
        data-slot="editor-layout-aside"
        className={cn(
          "grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 self-start",
          className,
        )}
        style={{
          position: "sticky",
          top: ASIDE_TOP,
          maxHeight: `calc(100dvh - ${ASIDE_TOP} - ${BOTTOM_CLEARANCE})`,
          overflowY: "auto",
        }}
      >
        {children}
      </aside>
    );
  }
  return (
    <aside
      aria-label={label}
      data-slot="editor-layout-aside"
      className={cn("min-w-0", className)}
    >
      {placement === "before" ? (
        <details className="group rounded-lg border border-edge bg-surface">
          <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {summaryLabel}
          </summary>
          <div className="grid gap-4 border-t border-edge p-4">{children}</div>
        </details>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">{children}</div>
      )}
    </aside>
  );
}

function Footer({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="editor-layout-footer"
      className={cn("col-span-full min-w-0", className)}
    >
      {children}
    </div>
  );
}

function LoadingBody({ desktop }: { desktop: boolean }) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-slot="editor-layout-loading"
      className={cn(
        "grid items-start",
        PAGE_GAP,
        desktop
          ? "grid-cols-[minmax(0,1fr)_17.5rem]"
          : "grid-cols-[minmax(0,1fr)]",
      )}
    >
      <span className="sr-only">Loading</span>
      <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-4", PAGE_GAP)}>
        <ViewSkeleton variant="form" rows={3} />
        <ViewSkeleton variant="form" rows={2} />
      </div>
      {desktop ? <Skeleton aria-hidden className="h-48 rounded-lg" /> : null}
    </div>
  );
}

function PanelBody({ state }: { state: EditorState }) {
  switch (state.kind) {
    case "error":
      return (
        <ViewState
          label="record"
          count={0}
          error={state.message}
          onRetry={state.onRetry}
          retrying={state.retrying}
        >
          {null}
        </ViewState>
      );
    case "not-found":
      return (
        <EmptyState
          size="md"
          headingLevel="h2"
          icon={SearchXIcon}
          title="Not found"
          description="This record does not exist or was removed."
          actions={
            state.action ? (
              <Button asChild>
                <a href={state.action.href}>{state.action.label}</a>
              </Button>
            ) : undefined
          }
        />
      );
    case "forbidden":
      return (
        <AccessGate
          allowed={false}
          mode="panel"
          reason="no-permission"
          requirement={state.requirement}
          action={
            state.request
              ? { label: "Request access", onClick: state.request }
              : undefined
          }
          className="min-h-80"
        >
          {null}
        </AccessGate>
      );
    case "feature-off":
      return (
        <AccessGate
          allowed={false}
          mode="panel"
          reason="feature-off"
          description={state.description}
          action={state.action}
          className="min-h-80"
        >
          {null}
        </AccessGate>
      );
    default:
      return null;
  }
}

const isPart = (node: ReactNode, part: unknown): node is ReactElement =>
  isValidElement(node) && node.type === part;

function EditorLayoutRoot({
  title,
  description,
  back,
  status,
  meta,
  mode = "edit",
  readOnly = false,
  dirty,
  dirtyCount,
  saving = false,
  saved = false,
  onSave,
  onDiscard,
  saveLabel = "Save changes",
  blockers = [],
  issues = [],
  issuesFocusKey,
  sections,
  asidePlacement = "after",
  width = "wide",
  state = { kind: "ready" },
  stickyHeader = true,
  children,
}: EditorLayoutProps) {
  const { hasShell } = useAppShell();
  const desktop = useIsDesktop();
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const wasSaving = useRef(false);

  const panel = resolveState(state, Boolean(readOnly));
  const ready = panel === "ready" || panel === "read-only";
  const isReadOnly = panel === "read-only";
  const shown = visibleSections(sections);
  const hasNav = panel === "loading" || (ready && shown.length > 1);
  const counts = issueCounts(issues, sections);
  const blocked = blockers.length > 0;
  const bar = barState({ dirty, saving, readOnly: isReadOnly, blocked });
  const guarded = ready && shouldGuardLeave(dirty, saving, saved);
  const { prompt, allowOnce } = useUnsavedLeaveGuard({
    dirty: guarded,
    interceptLinks: true,
  });

  useEffect(() => {
    if (saved) allowOnce();
  }, [saved, allowOnce]);

  useEffect(() => {
    if (wasSaving.current && !saving && !dirty && issues.length === 0) {
      setAnnouncement("Saved");
      const t = setTimeout(() => setAnnouncement(""), 3000);
      wasSaving.current = saving;
      return () => {
        clearTimeout(t);
        setAnnouncement("");
      };
    }
    wasSaving.current = saving;
  }, [saving, dirty, issues.length]);

  useEffect(() => {
    const el = !stickyHeader
      ? null
      : desktop
        ? barRef.current
        : hasNav
          ? navRef.current
          : null;
    if (!el) {
      setBarHeight(0);
      return;
    }
    const write = () => setBarHeight(el.getBoundingClientRect().height);
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => ro.disconnect();
  }, [desktop, hasNav, stickyHeader]);

  useEffect(() => {
    if (!desktop || !ready || isReadOnly || !dirty) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isSaveShortcut(e)) return;
      e.preventDefault();
      if (!saving && !blocked) onSave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [desktop, ready, isReadOnly, dirty, saving, blocked, onSave]);

  const parts = Children.toArray(children);
  const banners = parts.filter((p) => isPart(p, Banner));
  const aside = parts.find((p) => isPart(p, Aside));
  const footers = parts.filter((p) => isPart(p, Footer));
  const main = parts.filter(
    (p) => !isPart(p, Banner) && !isPart(p, Aside) && !isPart(p, Footer),
  );
  const order = asideOrder(asidePlacement, desktop);
  const hasAside = Boolean(aside) && order !== "hidden";
  const navItems: NavItem[] = shown.map((s) => ({
    id: s.id,
    label: s.label,
    status: counts[s.id] ? "error" : s.status,
  }));
  const pad = hasShell ? "" : PAGE_PADDING_X;
  const actionable = ready && !isReadOnly;

  const trailing =
    desktop && actionable ? (
      <div className="flex flex-wrap items-center gap-2">
        <span
          aria-live="polite"
          className="text-sm text-muted-foreground"
          data-slot="editor-layout-status"
        >
          {saving ? "Saving…" : dirty ? dirtySummary(dirtyCount) : ""}
        </span>
        {bar.showDiscard ? (
          <Button
            type="button"
            variant="ghost"
            disabled={bar.discardDisabled}
            onClick={onDiscard}
          >
            Discard
          </Button>
        ) : null}
        <LoadingButton
          type="button"
          loading={saving}
          kbd={dirty ? "Ctrl S" : undefined}
          reason={
            bar.saveDisabled && !saving
              ? blocked
                ? blockers.map((b) => ({
                    message: b.text,
                    focusId: b.fieldId,
                    onGo: b.onGo,
                  }))
                : bar.reason
              : undefined
          }
          onClick={onSave}
        >
          {saveLabel}
        </LoadingButton>
      </div>
    ) : null;

  const mainColumn = (
    <div
      data-slot="editor-layout-main"
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)] content-start",
        PAGE_GAP,
      )}
    >
      {main}
    </div>
  );
  const asideNode = hasAside ? aside : null;

  return (
    <EditorContext.Provider
      value={{
        readOnly: isReadOnly,
        desktop,
        counts,
        hidden: new Set(sections.filter((s) => s.hidden).map((s) => s.id)),
        placement: asidePlacement,
      }}
    >
      <div
        ref={rootRef}
        data-slot="editor-layout"
        data-state={panel}
        className={cn("relative mx-auto w-full", CONTENT_WIDTH[width])}
        style={
          {
            "--editor-bar-height": `${barHeight}px`,
            paddingBottom: hasShell ? undefined : BOTTOM_CLEARANCE,
          } as CSSProperties
        }
      >
        {!hasShell && shown[0] && ready ? (
          <a
            href={`#${shown[0].id}`}
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
          >
            Skip to form
          </a>
        ) : null}
        <div
          ref={barRef}
          role="group"
          aria-label="Editor actions"
          data-slot="editor-layout-bar"
          className={cn(
            "max-lg:contents",
            stickyHeader && "lg:sticky lg:z-30",
            "lg:border-b lg:border-edge lg:bg-background",
          )}
          style={stickyHeader ? { top: BAR_TOP } : undefined}
        >
          <div className={cn("py-3", pad)}>
            <PageHeader
              as="h1"
              focusOnMount
              loading={panel === "loading"}
              title={title}
              description={description}
              back={back}
              status={mode === "create" ? undefined : status}
              meta={meta}
              trailing={trailing}
            />
          </div>
          {ready && (isReadOnly || banners.length > 0) ? (
            <div className={pad}>
              {isReadOnly && readOnly ? (
                <Banner>
                  <Callout tone="info" compact>
                    {readOnly.reason}
                  </Callout>
                </Banner>
              ) : null}
              {banners}
            </div>
          ) : null}
          {ready || panel === "loading" ? (
            <SectionNav
              items={navItems}
              loading={panel === "loading"}
              rootRef={rootRef}
              navRef={navRef}
              barRef={barRef}
              desktop={desktop}
              stickyHeader={stickyHeader}
              pad={pad}
            />
          ) : null}
        </div>

        <div className={cn("pt-4", pad)}>
          {panel === "loading" ? (
            <LoadingBody desktop={desktop} />
          ) : ready ? (
            <div
              data-slot="editor-layout-body"
              className={cn(
                "grid items-start",
                PAGE_GAP,
                hasAside && desktop
                  ? "grid-cols-[minmax(0,1fr)_17.5rem]"
                  : "grid-cols-[minmax(0,1fr)]",
              )}
            >
              {issues.length > 0 ? (
                <ErrorSummary
                  issues={issues}
                  focusKey={issuesFocusKey}
                  className="col-span-full"
                />
              ) : null}
              {order === "before" ? asideNode : null}
              {mainColumn}
              {order === "after" ? asideNode : null}
              {footers}
            </div>
          ) : (
            <PanelBody state={state} />
          )}
        </div>

        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {actionable && !desktop && (dirty || saving) ? (
          <AppShell.BottomBar id="editor-save" layer="save">
            <UnsavedBar
              sticky={false}
              dirty={dirty}
              dirtyCount={dirtyCount}
              saving={saving}
              blockers={blockers}
              saveLabel={saveLabel}
              onSave={onSave}
              onDiscard={onDiscard}
            />
          </AppShell.BottomBar>
        ) : null}
        <LeaveGuardDialog
          prompt={prompt}
          description={`${dirtySummary(dirtyCount)} will be lost if you leave now.`}
        />
      </div>
    </EditorContext.Provider>
  );
}

export const EditorLayout = Object.assign(EditorLayoutRoot, {
  Banner,
  Section,
  Aside,
  Footer,
});
