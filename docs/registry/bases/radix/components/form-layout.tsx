"use client";

import {
  Children,
  cloneElement,
  createContext,
  type FormEvent,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import {
  AppShell,
  useAppShell,
} from "@/registry/bases/radix/components/app-shell";
import { reasonText } from "@/registry/bases/radix/components/blocker-logic";
import { Callout } from "@/registry/bases/radix/components/callout";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  ErrorSummary,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary";
import {
  columnWidthKey,
  leaveDecision,
  numberSections,
  resolveFormState,
  type StickyActionsMode,
  stickyMode,
} from "@/registry/bases/radix/components/form-layout-logic";
import { isSaveShortcut } from "@/registry/bases/radix/components/leave-guard-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { OutcomePanel } from "@/registry/bases/radix/components/outcome-panel";
import {
  type HeaderAction,
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import { RetryButton } from "@/registry/bases/radix/components/retry-notice";
import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import { useIsMobile } from "@/registry/bases/radix/hooks/use-mobile";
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

export type FormLayoutState =
  | { kind: "ready" }
  | { kind: "loading" }
  | { kind: "error"; message: string; onRetry?: () => void }
  | { kind: "forbidden"; requirement?: string }
  | {
      kind: "feature-off";
      title: string;
      description?: ReactNode;
      action?: HeaderAction;
    }
  | { kind: "not-found"; title?: string; backHref: string }
  | {
      kind: "empty";
      title: string;
      description?: ReactNode;
      action?: HeaderAction;
    };

export type FormLayoutProps = {
  /** Column width: `narrow` for one column of fields, `form` for two-column grids. */
  width?: "narrow" | "form";
  header: Omit<PageHeaderProps, "stickyAction" | "as">;
  /** Page-level state; anything but `ready` replaces the form under the header. */
  state?: FormLayoutState;
  /** Renders a `<form noValidate>` and submits on Enter and Cmd/Ctrl+S. */
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** Guards reload, tab close and link clicks until the form is saved. */
  dirty?: boolean;
  /** Disables the fields, marks the form busy and puts the primary action in its pending state. */
  pending?: boolean;
  /** `auto` pins the actions when the form is taller than the screen and always on phones. */
  stickyActions?: StickyActionsMode;
  className?: string;
  /** `FormLayout.Errors`, `.Section`, `.Result`, `.Actions` and `.Below`; sections must be direct children to be numbered. */
  children: ReactNode;
};

type Ctx = {
  formId?: string;
  pending: boolean;
  sticky: StickyActionsMode;
  resultSuccess: boolean;
};

const FormCtx = createContext<Ctx>({
  pending: false,
  sticky: "auto",
  resultSuccess: false,
});

const SCROLL_MARGIN = { scrollMarginTop: stickyTop("1rem") };

function Errors({
  issues,
  focusKey,
}: {
  issues: readonly SaveIssue[];
  focusKey?: number | string;
}) {
  return (
    <div
      data-slot="form-layout-errors"
      style={SCROLL_MARGIN}
      className="min-w-0 empty:hidden"
    >
      <ErrorSummary issues={issues} focusKey={focusKey} />
    </div>
  );
}

type SectionProps = {
  title: ReactNode;
  description?: ReactNode;
  /** A number, or `auto` to continue from the previous section; sections without it stay unnumbered. */
  number?: number | "auto";
  children: ReactNode;
};

function Section({ title, description, number, children }: SectionProps) {
  const id = useId();
  const numbered = typeof number === "number";
  return (
    <section
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      data-slot="form-layout-section"
      style={SCROLL_MARGIN}
      className="grid min-w-0 grid-cols-1 gap-4"
    >
      <div className="flex items-start gap-3">
        {numbered ? (
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full border border-edge bg-muted text-xs font-medium tabular-nums"
          >
            {number}
          </span>
        ) : null}
        <div className="grid min-w-0 gap-0.5">
          <h2
            id={`${id}-title`}
            className="text-base font-semibold break-words"
          >
            {title}
          </h2>
          {description ? (
            <p id={`${id}-desc`} className="text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div
        className={cn("grid min-w-0 grid-cols-1 gap-4", numbered && "sm:pl-9")}
      >
        {children}
      </div>
    </section>
  );
}
type ResultProps = {
  tone: "success" | "error";
  title: ReactNode;
  message?: ReactNode;
  primary: { label: string; onClick(): void };
  secondary?: { label: string; onClick(): void };
};

function Result({ tone, title, message, primary, secondary }: ResultProps) {
  return (
    <div
      data-slot="form-layout-result"
      className="min-w-0 rounded-lg border border-edge bg-card p-4 break-words sm:p-6"
    >
      <OutcomePanel
        tone={tone}
        title={title}
        message={message}
        primary={primary}
        secondary={secondary}
      />
    </div>
  );
}

type ActionsProps = {
  primary: {
    label: string;
    pendingLabel?: string;
    /** Keeps the button focusable but inert, and shows this reason. */
    disabledReason?: string | null;
    type?: "submit" | "button";
    onClick?: () => void;
  };
  secondary?: { label: string; onClick?: () => void; href?: string };
  hint?: ReactNode;
};

function Actions({ primary, secondary, hint }: ActionsProps) {
  const ctx = useContext(FormCtx);
  const isPhone = useIsMobile();
  const sentinel = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setTall(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ctx.resultSuccess]);

  if (ctx.resultSuccess) return null;

  const mode = stickyMode(ctx.sticky, {
    isPhone,
    formTall: tall,
    resultShown: false,
  });
  const type = primary.type ?? "submit";
  const body = (
    <div className="flex flex-col gap-2 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-3">
      <LoadingButton
        type={type}
        form={type === "submit" ? ctx.formId : undefined}
        loading={ctx.pending}
        loadingText={primary.pendingLabel}
        reason={primary.disabledReason}
        onClick={primary.onClick}
        className="w-full sm:w-auto"
      >
        {primary.label}
      </LoadingButton>
      {secondary ? (
        secondary.href ? (
          <Button asChild variant="ghost" className="w-full sm:w-auto">
            <a href={secondary.href}>{secondary.label}</a>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            className="w-full sm:w-auto"
            disabled={ctx.pending}
            onClick={secondary.onClick}
          >
            {secondary.label}
          </Button>
        )
      ) : null}
    </div>
  );
  const content = (
    <div className="grid gap-2">
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {body}
    </div>
  );

  return (
    <>
      {mode === "sticky" ? (
        <AppShell.BottomBar id="form-actions" layer="action">
          {content}
        </AppShell.BottomBar>
      ) : (
        <div data-slot="form-layout-actions" className="min-w-0">
          {content}
        </div>
      )}
      <div ref={sentinel} aria-hidden className="-mt-4 h-px lg:-mt-6" />
    </>
  );
}

function Below({ title, children }: { title: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      data-slot="form-layout-below"
      className="grid min-w-0 grid-cols-1 gap-3 border-t border-edge pt-4 lg:pt-6"
    >
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function isPart(node: ReactNode, part: unknown): node is ReactElement {
  return isValidElement(node) && node.type === part;
}

function StateFocus({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className="min-w-0 outline-none">
      {children}
    </div>
  );
}

function StateAction({ action }: { action?: HeaderAction }) {
  if (!action) return null;
  if (action.href)
    return (
      <Button asChild>
        <a href={action.href}>{action.label}</a>
      </Button>
    );
  return (
    <Button type="button" onClick={action.onSelect}>
      {action.label}
    </Button>
  );
}

function FormSkeleton({ sections }: { sections: number }) {
  return (
    <div
      role="status"
      aria-label="Loading form"
      data-slot="form-layout-skeleton"
      className={cn("grid", PAGE_GAP)}
    >
      {Array.from({ length: sections }, (_, i) => (
        <div key={i} className="grid gap-4">
          <Skeleton className="h-5 w-32" />
          <div className="grid gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="grid gap-1.5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
      <Skeleton className="h-9 w-28 sm:ml-auto" />
    </div>
  );
}

function FormLayoutRoot({
  width = "narrow",
  header,
  state,
  onSubmit,
  dirty = false,
  pending = false,
  stickyActions = "auto",
  className,
  children,
}: FormLayoutProps) {
  const formId = useId();
  const { hasShell } = useAppShell();
  const nodes = Children.toArray(children);
  const sections = nodes.filter((n) =>
    isPart(n, Section),
  ) as ReactElement<SectionProps>[];
  const numbers = numberSections(sections.map((s) => s.props));
  const resultSuccess = nodes.some(
    (n) => isPart(n, Result) && (n.props as ResultProps).tone === "success",
  );
  const view = resolveFormState(state, { pending, resultSuccess });
  const { prompt } = useUnsavedLeaveGuard({
    dirty:
      view.view === "form" && leaveDecision(dirty, resultSuccess) === "ask",
    interceptLinks: true,
  });

  let sectionIndex = 0;
  const body = nodes
    .filter((n) => !isPart(n, Below))
    .map((n) => {
      if (isPart(n, Section)) {
        const number = numbers[sectionIndex++];
        return cloneElement(n as ReactElement<SectionProps>, {
          number: number ?? undefined,
        });
      }
      return n;
    });
  const below = nodes.filter((n) => isPart(n, Below));
  const fields = body.filter(
    (n) => !isPart(n, Errors) && !isPart(n, Result) && !isPart(n, Actions),
  );
  const lead = body.filter((n) => isPart(n, Errors));
  const tail = body.filter((n) => isPart(n, Result) || isPart(n, Actions));

  const submitBlocked = nodes.some(
    (n) =>
      isPart(n, Actions) &&
      Boolean(reasonText((n.props as ActionsProps).primary.disabledReason)),
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (!dirty || pending || submitBlocked || !isSaveShortcut(e)) return;
    e.preventDefault();
    e.currentTarget.requestSubmit();
  };

  const form = (
    <>
      {lead}
      <fieldset
        disabled={pending}
        className={cn("m-0 grid min-w-0 grid-cols-1 border-0 p-0", PAGE_GAP)}
      >
        {fields}
      </fieldset>
      {tail}
    </>
  );

  let content: ReactNode;
  switch (view.view) {
    case "form":
      content = (
        <>
          {onSubmit ? (
            <form
              id={formId}
              noValidate
              aria-label={
                typeof header.title === "string" ? header.title : undefined
              }
              aria-busy={view.busy || undefined}
              onSubmit={onSubmit}
              onKeyDown={handleKeyDown}
              className={cn("grid min-w-0 grid-cols-1", PAGE_GAP)}
            >
              {form}
            </form>
          ) : (
            <div
              aria-busy={view.busy || undefined}
              className={cn("grid min-w-0 grid-cols-1", PAGE_GAP)}
            >
              {form}
            </div>
          )}
          {below}
        </>
      );
      break;
    case "skeleton":
      content = <FormSkeleton sections={Math.max(sections.length, 2)} />;
      break;
    case "error": {
      const s = state as Extract<FormLayoutState, { kind: "error" }>;
      content = (
        <StateFocus key="error">
          <Callout
            tone="error"
            title="This form could not be loaded"
            action={s.onRetry ? <RetryButton onRetry={s.onRetry} /> : undefined}
          >
            {s.message}
          </Callout>
        </StateFocus>
      );
      break;
    }
    case "forbidden": {
      const s = state as Extract<FormLayoutState, { kind: "forbidden" }>;
      content = (
        <StateFocus key="forbidden">
          <AccessGate
            allowed={false}
            mode="panel"
            requirement={s.requirement}
            className="min-h-64"
          >
            {null}
          </AccessGate>
        </StateFocus>
      );
      break;
    }
    case "not-found": {
      const s = state as Extract<FormLayoutState, { kind: "not-found" }>;
      content = (
        <StateFocus key="not-found">
          <EmptyState
            size="md"
            headingLevel="h2"
            title={s.title ?? "Page not found"}
            description="It may have moved or been removed."
            actions={
              <Button asChild>
                <a href={s.backHref}>Go back</a>
              </Button>
            }
          />
        </StateFocus>
      );
      break;
    }
    default: {
      const s = state as Extract<
        FormLayoutState,
        { kind: "feature-off" | "empty" }
      >;
      content = (
        <StateFocus key={view.view}>
          <EmptyState
            size="md"
            headingLevel="h2"
            title={s.title}
            description={s.description}
            actions={<StateAction action={s.action} />}
          />
        </StateFocus>
      );
    }
  }

  return (
    <FormCtx.Provider
      value={{
        formId: onSubmit ? formId : undefined,
        pending,
        sticky: stickyActions,
        resultSuccess,
      }}
    >
      <div
        data-slot="form-layout"
        data-state={view.view}
        style={hasShell ? undefined : { paddingBottom: BOTTOM_CLEARANCE }}
        className={cn(
          "relative mx-auto flex w-full min-w-0 flex-col",
          CONTENT_WIDTH[columnWidthKey(width)],
          PAGE_GAP,
          !hasShell && [PAGE_PADDING_X, PAGE_PADDING_Y],
          className,
        )}
      >
        <PageHeader
          {...header}
          loading={header.loading || view.view === "skeleton"}
          focusOnMount
        />
        {content}
      </div>
      <LeaveGuardDialog prompt={prompt} />
    </FormCtx.Provider>
  );
}

export const FormLayout = Object.assign(FormLayoutRoot, {
  Errors,
  Section,
  Result,
  Actions,
  Below,
});
