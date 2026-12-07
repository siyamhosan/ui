"use client";

import {
  ChevronDownIcon,
  CompassIcon,
  InboxIcon,
  Loader2Icon,
} from "lucide-react";
import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import { Callout } from "@/registry/bases/radix/components/callout";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  ErrorSummary,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary";
import {
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import { StepRail } from "@/registry/bases/radix/components/step-rail";
import { deriveStepStates } from "@/registry/bases/radix/components/step-rail-logic";
import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import {
  ViewSkeleton,
  ViewState,
} from "@/registry/bases/radix/components/view-state";
import {
  asideVisible,
  attemptAdvance,
  backTarget,
  footerLabels,
  nextAction,
  reachedIndex,
  resolveStep,
  stepDocumentTitle,
} from "@/registry/bases/radix/components/wizard-layout-logic";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  PAGE_GAP,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type WizardStep = {
  id: string;
  label: string;
  /** What the person chose, shown under the label in the rail. */
  summary?: ReactNode;
  optional?: boolean;
  /** Returns a problem message to block Continue, or null to allow it. */
  validate?(): string | null | Promise<string | null>;
};

export type WizardState =
  | { kind: "loading" }
  | { kind: "error"; onRetry(): void; message?: string }
  | { kind: "forbidden"; reason?: ReactNode }
  | { kind: "feature-off"; message?: ReactNode }
  | { kind: "not-found" }
  | { kind: "empty"; message: ReactNode; action?: ReactNode }
  | { kind: "success" };

export type WizardLayoutProps = {
  steps: readonly WizardStep[];
  /** Id of the current step; the route owns it. */
  current: string;
  /** Index of the furthest step reached; later steps stay locked. Defaults to what the person has reached here. */
  furthest?: number;
  onStepChange(id: string, reason: "next" | "back" | "jump"): void;
  onFinish(): void | Promise<void>;
  header: PageHeaderProps;
  /** Page-level state shown in place of the step. */
  state?: WizardState;
  /** Width of the step body when there is no aside. */
  width?: "narrow" | "form" | "default";
  /** Label for Continue, naming the next step. */
  nextLabel?(next: WizardStep): string;
  finishLabel?: string;
  /** Blocks Continue and Back while the page saves. */
  busy?: boolean;
  /** Guards reload and in-app navigation while true. */
  dirty?: boolean;
  /** `auto` uses the AppShell bottom bar when there is one; `inline` always sticks inside the layout. */
  bottomBar?: "auto" | "shell" | "inline";
  children: ReactNode;
};

type AsideProps = {
  /** Step id the aside appears from; it shows on every step when omitted. */
  fromStep?: string;
  title: string;
  /** On phones the aside starts collapsed under the step body. */
  collapsible?: boolean;
  className?: string;
  children: ReactNode;
};

function Aside(_props: AsideProps): ReactNode {
  return null;
}

function Notice(_props: { children: ReactNode }): ReactNode {
  return null;
}

function Footer(_props: {
  /** Left-side extra such as "Save and exit". */
  extra?: ReactNode;
}): ReactNode {
  return null;
}

function Success(_props: { children: ReactNode }): ReactNode {
  return null;
}

function pick<P>(
  nodes: ReactNode,
  part: (props: P) => ReactNode,
): ReactElement<P> | undefined {
  return Children.toArray(nodes).find(
    (n): n is ReactElement<P> => isValidElement(n) && n.type === part,
  );
}

function rest(nodes: ReactNode): ReactNode[] {
  const parts: unknown[] = [Aside, Notice, Footer, Success];
  return Children.toArray(nodes).filter(
    (n) => !(isValidElement(n) && parts.includes(n.type)),
  );
}

function WizardSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6">
      <div className="grid gap-2 lg:hidden">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <div className="hidden gap-5 lg:grid">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-2">
            <Skeleton className="size-6 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-4">
        <Skeleton className="h-6 w-48" />
        <ViewSkeleton variant="form" rows={3} />
      </div>
    </div>
  );
}

function AsidePanel({
  title,
  collapsible,
  className,
  children,
}: Omit<AsideProps, "fromStep">) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <aside
      aria-label={title}
      data-slot="wizard-layout-aside"
      style={
        {
          "--wizard-top": stickyTop("1rem"),
        } as CSSProperties
      }
      className={cn(
        "min-w-0 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-sm)] lg:sticky lg:top-[var(--wizard-top)] lg:max-h-[calc(100dvh-var(--wizard-top))] lg:overflow-y-auto",
        className,
      )}
    >
      {collapsible ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 rounded-md text-left text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:hidden"
        >
          {title}
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "size-4 transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
      ) : null}
      <h2
        className={cn(
          "text-sm font-medium",
          collapsible ? "hidden lg:block" : "block",
        )}
      >
        {title}
      </h2>
      <div
        id={bodyId}
        className={cn(
          "mt-3 text-sm",
          collapsible && !open && "hidden lg:block",
        )}
      >
        {children}
      </div>
    </aside>
  );
}

function WizardLayoutRoot({
  steps,
  current,
  furthest,
  onStepChange,
  onFinish,
  header,
  state,
  width = "narrow",
  nextLabel,
  finishLabel = "Finish",
  busy,
  dirty,
  bottomBar = "auto",
  children,
}: WizardLayoutProps) {
  const { hasShell } = useAppShell();
  const formId = useId();
  const stepId = `${formId}-step`;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const [reached, setReached] = useState(0);
  const [pending, setPending] = useState(false);
  const [issues, setIssues] = useState<SaveIssue[]>([]);
  const [focusKey, setFocusKey] = useState(0);
  const [finishError, setFinishError] = useState<string | null>(null);

  const index = steps.findIndex((s) => s.id === current);
  const reach = reachedIndex(furthest, reached, steps.length);
  const resolved = resolveStep(steps, current, reach);
  const stepIndex = Math.max(index, 0);
  const step = steps[stepIndex];
  const kind = state?.kind;
  const success = kind === "success";
  const showStep = !state && steps.length > 0 && !resolved.redirected;
  const guardOn = Boolean(dirty) && !success;
  const { prompt } = useUnsavedLeaveGuard({ dirty: guardOn });

  const slots = useMemo(
    () => ({
      aside: pick<AsideProps>(children, Aside),
      notice: pick<{ children: ReactNode }>(children, Notice),
      footer: pick<{ extra?: ReactNode }>(children, Footer),
      success: pick<{ children: ReactNode }>(children, Success),
      body: rest(children),
    }),
    [children],
  );

  useEffect(() => {
    setIssues([]);
    setFinishError(null);
  }, [current]);

  useEffect(() => {
    if (!showStep || !step) return;
    const title = stepDocumentTitle(
      stepIndex,
      steps.length,
      step.label,
      typeof header.title === "string" ? header.title : undefined,
    );
    const previous = document.title;
    document.title = title;
    if (firstRender.current) firstRender.current = false;
    else titleRef.current?.focus({ preventScroll: false });
    return () => {
      document.title = previous;
    };
    // The title moves with the step only; header edits do not refocus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, showStep]);

  useEffect(() => {
    if (!success) return;
    const target =
      successRef.current?.querySelector<HTMLElement>("h1, h2, h3") ??
      successRef.current;
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus();
  }, [success]);

  const errorIndexes = useMemo(
    () => (issues.length > 0 ? [stepIndex] : []),
    [issues.length, stepIndex],
  );
  const railState = useMemo(() => {
    const states = success
      ? steps.map(() => "done" as const)
      : deriveStepStates(steps.length, stepIndex, reach, errorIndexes);
    return steps.map((s, i) => ({
      id: s.id,
      label: s.label,
      summary: s.summary,
      state: states[i] ?? ("todo" as const),
    }));
  }, [steps, stepIndex, reach, errorIndexes, success]);

  const labels = footerLabels(steps, current, nextLabel, finishLabel);
  const back = backTarget(steps, current);
  const locked = Boolean(busy) || pending;

  const advance = async () => {
    if (locked || !step) return;
    setPending(true);
    setFinishError(null);
    try {
      const result = await attemptAdvance(steps, current, reach);
      if (!result.ok) {
        setIssues([{ message: result.problem }]);
        setFocusKey((k) => k + 1);
        return;
      }
      setIssues([]);
      setReached(result.furthest);
      const action = nextAction(steps, current);
      if (action.kind === "next") {
        onStepChange(action.step.id, "next");
        return;
      }
      try {
        await onFinish();
      } catch (error) {
        setFinishError(
          error instanceof Error && error.message
            ? error.message
            : "Could not finish. Try again.",
        );
        requestAnimationFrame(() => continueRef.current?.focus());
      }
    } finally {
      setPending(false);
    }
  };

  const headerNode = <PageHeader {...header} />;
  const outer = cn(
    "grid min-w-0",
    PAGE_GAP,
    !hasShell && [
      "mx-auto w-full",
      CONTENT_WIDTH.default,
      PAGE_PADDING_X,
      PAGE_PADDING_Y,
    ],
  );
  const outerStyle: CSSProperties | undefined = hasShell
    ? undefined
    : { paddingBottom: BOTTOM_CLEARANCE };

  const wrap = (body: ReactNode) => (
    <div
      data-slot="wizard-layout"
      data-state={kind}
      className={outer}
      style={outerStyle}
    >
      {headerNode}
      {body}
      <LeaveGuardDialog prompt={prompt} />
    </div>
  );

  if (kind === "loading") {
    return wrap(
      <ViewState label="step" count={0} loading skeleton={<WizardSkeleton />}>
        {null}
      </ViewState>,
    );
  }
  if (state?.kind === "error") {
    return wrap(
      <ViewState
        label="step"
        count={0}
        error={state.message ?? "The step could not be loaded. Try again."}
        onRetry={state.onRetry}
      >
        {null}
      </ViewState>,
    );
  }
  if (state?.kind === "forbidden" || state?.kind === "feature-off") {
    return wrap(
      <AccessGate
        allowed={false}
        mode="panel"
        reason={state.kind === "forbidden" ? "no-permission" : "feature-off"}
        description={state.kind === "forbidden" ? state.reason : state.message}
      >
        {null}
      </AccessGate>,
    );
  }
  if (state?.kind === "empty") {
    return wrap(
      <EmptyState
        size="md"
        icon={InboxIcon}
        title="Nothing to start with"
        description={state.message}
        actions={state.action}
      />,
    );
  }
  if (kind === "not-found" || (resolved.redirected && !success)) {
    const first = steps[0];
    return wrap(
      <EmptyState
        size="md"
        icon={CompassIcon}
        tone="warning"
        title="This step is not available"
        description="The answers it needs are missing. Start again from the first step."
        actions={
          first ? (
            <Button
              type="button"
              onClick={() => onStepChange(first.id, "jump")}
            >
              Start again
            </Button>
          ) : undefined
        }
      />,
    );
  }

  const railNode = (
    <>
      <StepRail
        steps={railState}
        current={success ? "" : current}
        compact
        label="Steps"
        className="lg:hidden"
      />
      <div
        data-slot="wizard-layout-rail"
        style={{ "--wizard-top": stickyTop("1rem") } as CSSProperties}
        className="hidden lg:sticky lg:top-[var(--wizard-top)] lg:block lg:max-h-[calc(100dvh-var(--wizard-top))] lg:self-start lg:overflow-y-auto"
      >
        <StepRail
          steps={railState}
          current={success ? "" : current}
          orientation="vertical"
          onSelect={
            success ? undefined : (id) => !locked && onStepChange(id, "jump")
          }
        />
      </div>
    </>
  );

  if (success) {
    return wrap(
      <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6">
        {railNode}
        <div
          ref={successRef}
          data-slot="wizard-layout-success"
          className={cn("mx-auto w-full min-w-0", CONTENT_WIDTH[width])}
        >
          {slots.success?.props.children}
        </div>
      </div>,
    );
  }

  const hasAside =
    slots.aside !== undefined &&
    asideVisible(steps, current, slots.aside.props.fromStep);

  const bodyNode = (
    <div
      id={stepId}
      tabIndex={-1}
      data-slot="wizard-layout-step"
      className="grid min-w-0 gap-4 outline-none"
    >
      {slots.notice ? (
        <div role="note">{slots.notice.props.children}</div>
      ) : null}
      <ErrorSummary issues={issues} focusKey={focusKey} />
      {finishError ? (
        <div role="alert">
          <Callout
            tone="error"
            title="Could not finish"
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void advance()}
              >
                Retry
              </Button>
            }
          >
            {finishError}
          </Callout>
        </div>
      ) : null}
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="text-lg font-semibold tracking-tight outline-none"
      >
        {step?.label}
      </h2>
      <form
        id={formId}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void advance();
        }}
        className="grid min-w-0 gap-4"
      >
        {slots.body}
      </form>
    </div>
  );

  const footerInner = (
    <div
      role="group"
      aria-label="Step navigation"
      data-slot="wizard-layout-footer"
      className={cn(
        "mx-auto flex w-full flex-wrap items-center gap-2",
        hasAside ? CONTENT_WIDTH.default : CONTENT_WIDTH[width],
      )}
    >
      {back ? (
        <Button
          type="button"
          variant="outline"
          disabled={locked}
          onClick={() => onStepChange(back.id, "back")}
        >
          {labels.back}
        </Button>
      ) : null}
      {slots.footer?.props.extra ? (
        <div className="min-w-0 text-sm">{slots.footer.props.extra}</div>
      ) : null}
      <Button
        ref={continueRef}
        type="submit"
        form={formId}
        aria-busy={locked || undefined}
        softDisabled={locked}
        className="ml-auto"
      >
        {locked ? (
          <Loader2Icon
            aria-hidden
            className="animate-spin motion-reduce:animate-none"
          />
        ) : null}
        {labels.next}
      </Button>
    </div>
  );

  const useShellBar = bottomBar !== "inline";

  return (
    <div data-slot="wizard-layout" className={outer} style={outerStyle}>
      {!hasShell ? (
        <a
          href={`#${stepId}`}
          className="sr-only focus:not-sr-only focus:rounded-md focus:border focus:border-edge focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
        >
          Skip to step content
        </a>
      ) : null}
      {headerNode}
      <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6">
        {railNode}
        <div
          className={cn(
            "min-w-0",
            hasAside
              ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6"
              : cn("mx-auto w-full", CONTENT_WIDTH[width]),
          )}
        >
          {bodyNode}
          {hasAside && slots.aside ? (
            <AsidePanel
              title={slots.aside.props.title}
              collapsible={slots.aside.props.collapsible}
              className={slots.aside.props.className}
            >
              {slots.aside.props.children}
            </AsidePanel>
          ) : null}
        </div>
      </div>
      {useShellBar ? (
        <AppShell.BottomBar id="wizard-footer" layer="action">
          {footerInner}
        </AppShell.BottomBar>
      ) : (
        <div
          data-slot="wizard-layout-bar"
          className="sticky bottom-0 z-20 -mx-3 border-t border-edge bg-background/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] backdrop-blur sm:-mx-4 lg:-mx-6"
        >
          {footerInner}
        </div>
      )}
      <LeaveGuardDialog prompt={prompt} />
    </div>
  );
}

export const WizardLayout = Object.assign(WizardLayoutRoot, {
  Aside,
  Notice,
  Footer,
  Success,
});
