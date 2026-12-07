"use client";

import type { ComponentType, ReactNode, Ref } from "react";

import {
  BanIcon,
  CheckCircle2Icon,
  ClockIcon,
  LinkIcon,
  PowerOffIcon,
  SearchXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { useAppShell } from "@/registry/bases/radix/components/app-shell";
import {
  authAnnouncement,
  type AuthStateCopy,
  authStateCopy,
  type AuthStatus,
  shouldRefocus,
} from "@/registry/bases/radix/components/auth-layout-logic";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  EmptyState,
  type EmptyTone,
} from "@/registry/bases/radix/components/empty-state";
import {
  RetryButton,
  RetryNotice,
} from "@/registry/bases/radix/components/retry-notice";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  fillHeight,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { AuthStateCopy, AuthStatus };

type StateStatus = Exclude<AuthStatus, "ready" | "loading">;

const STATE_VISUALS: Record<
  StateStatus,
  { icon: ComponentType<{ className?: string }>; tone: EmptyTone }
> = {
  error: { icon: TriangleAlertIcon, tone: "error" },
  success: { icon: CheckCircle2Icon, tone: "success" },
  "invalid-link": { icon: LinkIcon, tone: "warning" },
  "expired-link": { icon: ClockIcon, tone: "warning" },
  "not-found": { icon: SearchXIcon, tone: "neutral" },
  denied: { icon: BanIcon, tone: "warning" },
  "feature-off": { icon: PowerOffIcon, tone: "neutral" },
};

export type AuthLayoutProps = {
  title: string;
  description?: ReactNode;
  /** Which page state to show; `ready` shows the children. */
  status?: AuthStatus;
  /** Logo and name, shown at the top of the content column. */
  brand?: ReactNode;
  brandHref?: string;
  /** Alternate action inside the card, such as "Back to sign in". */
  footer?: ReactNode;
  /** Terms, privacy and support links under the card. */
  legal?: ReactNode;
  /** Panel beside the card from the lg breakpoint, never shown on phones. */
  aside?: ReactNode;
  asideLabel?: string;
  asidePosition?: "end" | "start";
  /** Notice above the form, such as "Your session expired". */
  banner?: ReactNode;
  /** Submit error shown above the form while the form stays. */
  error?: string | null;
  onRetry?: () => void;
  /** Ref for the submit error, so the form owner can move focus to it. */
  errorRef?: Ref<HTMLDivElement>;
  /** Copy for each non-ready state; only the given keys replace the defaults. */
  states?: Partial<Record<StateStatus, AuthStateCopy>>;
  /** Rows in the loading skeleton. */
  skeletonFields?: number;
  /** Moves focus to the title when the status changes. */
  focusOnChange?: boolean;
  className?: string;
  children?: ReactNode;
};

function AuthBrand({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="auth-brand"
      className={cn(
        "flex items-center gap-2 text-sm font-semibold tracking-tight",
        className,
      )}
    >
      {children}
    </div>
  );
}

function AuthAside({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="auth-aside-content"
      className={cn("grid gap-4 text-center", className)}
    >
      {children}
    </div>
  );
}

function AuthFooter({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="auth-footer"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

function AuthLegal({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="auth-legal"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

function AuthDivider({
  className,
  children = "or",
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="auth-divider"
      role="separator"
      className={cn(
        "flex items-center gap-3 text-xs text-muted-foreground uppercase",
        className,
      )}
    >
      <span aria-hidden className="h-px flex-1 bg-edge" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-edge" />
    </div>
  );
}

function AuthLayoutRoot({
  title,
  description,
  status = "ready",
  brand,
  brandHref,
  footer,
  legal,
  aside,
  asideLabel,
  asidePosition = "end",
  banner,
  error,
  onRetry,
  errorRef,
  states,
  skeletonFields = 2,
  focusOnChange = true,
  className,
  children,
}: AuthLayoutProps) {
  const { hasShell } = useAppShell();
  const cardRef = useRef<HTMLElement>(null);
  const prevStatus = useRef<AuthStatus | null>(null);
  const descId = useId();
  const Main = hasShell ? "div" : "main";
  const isState = status !== "ready" && status !== "loading";
  const stateCopy = isState ? authStateCopy(status, states?.[status]) : null;
  const announcement = authAnnouncement(status, stateCopy?.title);

  useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (!focusOnChange) return;
    const move =
      prev === null
        ? status !== "ready" && status !== "loading"
        : shouldRefocus(prev, status);
    if (!move) return;
    const heading = cardRef.current?.querySelector<HTMLElement>("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [status, focusOnChange]);

  const brandNode = brand ? (
    <header data-slot="auth-header" className="flex">
      {brandHref ? (
        <a
          href={brandHref}
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {brand}
        </a>
      ) : (
        brand
      )}
    </header>
  ) : null;

  const asideNode = aside ? (
    <aside
      data-slot="auth-aside"
      aria-hidden={asideLabel ? undefined : true}
      inert={asideLabel ? undefined : true}
      aria-label={asideLabel}
      className={cn(
        "hidden flex-1 items-center justify-center border-edge bg-surface-raised p-8 @4xl/auth:flex",
        asidePosition === "start" ? "border-r" : "border-l",
      )}
    >
      {aside}
    </aside>
  ) : null;

  let body: ReactNode;
  if (isState && stateCopy) {
    const copy = stateCopy;
    const visual = STATE_VISUALS[status];
    const actions =
      copy.actions ??
      (status === "error" && onRetry ? (
        <RetryButton onRetry={onRetry} />
      ) : undefined);
    body = (
      <EmptyState
        bordered={false}
        size="md"
        headingLevel="h1"
        title={copy.title ?? title}
        description={copy.description}
        icon={copy.icon ?? visual.icon}
        tone={visual.tone}
        actions={actions}
        className="p-0 md:p-0"
      />
    );
  } else {
    body = (
      <>
        <div className="mb-5 grid gap-1.5 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-balance outline-none">
            {title}
          </h1>
          {description ? (
            <p
              id={descId}
              className="text-sm/relaxed text-pretty text-muted-foreground"
            >
              {description}
            </p>
          ) : null}
        </div>
        {status === "loading" ? (
          <ViewSkeleton variant="form" rows={skeletonFields} />
        ) : (
          <div className="grid gap-4">
            {banner}
            {error ? (
              <div ref={errorRef} tabIndex={-1} className="outline-none">
                {onRetry ? (
                  <RetryNotice tone="error" title={error} onRetry={onRetry} />
                ) : (
                  <Callout tone="error" title={error} />
                )}
              </div>
            ) : null}
            {children}
          </div>
        )}
      </>
    );
  }

  return (
    <div
      data-slot="auth-layout"
      data-status={status}
      style={{ minHeight: hasShell ? fillHeight() : "100dvh" }}
      className={cn(
        "@container/auth flex bg-background text-foreground",
        className,
      )}
    >
      {asidePosition === "start" ? asideNode : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className={cn(
            "flex flex-1 flex-col gap-6",
            PAGE_PADDING_X,
            PAGE_PADDING_Y,
          )}
          style={{ paddingBottom: BOTTOM_CLEARANCE }}
        >
          {brandNode}
          <Main
            id={hasShell ? undefined : "main"}
            className={cn(
              "m-auto flex w-full flex-col items-center [@media(max-height:479px)]:mt-0 [@media(max-height:479px)]:mb-auto",
              CONTENT_WIDTH.narrow,
            )}
          >
            <section
              ref={cardRef}
              data-slot="auth-card"
              aria-busy={status === "loading" || undefined}
              aria-describedby={!isState && description ? descId : undefined}
              className="w-full max-w-sm rounded-xl border border-edge bg-surface p-5 shadow-[var(--depth-md)] sm:p-6"
            >
              {body}
              {footer ? (
                <div className="mt-4 border-t border-edge pt-4">{footer}</div>
              ) : null}
            </section>
          </Main>
          {legal ? (
            <footer data-slot="auth-legal-row">
              <AuthLegal>{legal}</AuthLegal>
            </footer>
          ) : null}
        </div>
        <div
          role={announcement.role ?? undefined}
          className="sr-only"
          key={status}
        >
          {announcement.role ? announcement.text : null}
        </div>
      </div>
      {asidePosition === "start" ? null : asideNode}
    </div>
  );
}

export const AuthLayout = Object.assign(AuthLayoutRoot, {
  Brand: AuthBrand,
  Aside: AuthAside,
  Footer: AuthFooter,
  Legal: AuthLegal,
  Divider: AuthDivider,
});
