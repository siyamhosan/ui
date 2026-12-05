"use client";

import type { ComponentType, ReactNode } from "react";

import {
  CloudOffIcon,
  CompassIcon,
  LockIcon,
  OctagonAlertIcon,
  TimerOffIcon,
} from "lucide-react";
import Link from "next/link";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  defaultActions,
  STATUS_COPY,
  type StatusActionId,
  type StatusKind,
} from "@/registry/bases/radix/components/status-page-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const ICON: Record<StatusKind, ComponentType<{ className?: string }>> = {
  "not-found": CompassIcon,
  error: OctagonAlertIcon,
  forbidden: LockIcon,
  offline: CloudOffIcon,
  expired: TimerOffIcon,
};

export type StatusPageProps = {
  kind: StatusKind;
  /** Overrides the default copy for the kind. */
  title?: string;
  description?: string;
  /** Error digest / request id, shown with a copy button for support. */
  reference?: string;
  /** Replaces the default actions entirely; null shows none. */
  actions?: ReactNode | null;
  /** Called by the default "Try again" action (error, offline). */
  onRetry?: () => void;
  homeHref?: string;
  homeLabel?: string;
  signInHref?: string;
  /** Likely destinations, shown under the message (useful for not-found). */
  suggestions?: readonly { label: string; href: string }[];
  /** Standalone page (centered, full height) or inside the shell. Default true. */
  fullPage?: boolean;
  /** sm = compact (inline in a card or panel, no big code). Default md. */
  size?: "sm" | "md";
  className?: string;
};

export function StatusPage({
  kind,
  title,
  description,
  reference,
  actions,
  onRetry,
  homeHref = "/",
  homeLabel = "Go to overview",
  signInHref = "/sign-in",
  suggestions,
  fullPage = true,
  size = "md",
  className,
}: StatusPageProps) {
  const copy = STATUS_COPY[kind];
  const ids = defaultActions(kind, Boolean(onRetry));
  const primaryId = ids[0];

  const render = (id: StatusActionId) => {
    const variant = id === primaryId ? "default" : "outline";
    switch (id) {
      case "retry":
        return (
          <Button key={id} size="sm" variant={variant} onClick={onRetry}>
            Try again
          </Button>
        );
      case "reload":
        return (
          <Button
            key={id}
            size="sm"
            variant={variant}
            onClick={() => window.location.reload()}
          >
            Reload
          </Button>
        );
      case "home":
        return (
          <Button key={id} size="sm" variant={variant} asChild>
            <Link href={homeHref}>{homeLabel}</Link>
          </Button>
        );
      case "sign-in":
        return (
          <Button key={id} size="sm" variant={variant} asChild>
            <Link href={signInHref}>Sign in</Link>
          </Button>
        );
    }
  };

  const Root = fullPage ? "main" : "div";
  return (
    <Root
      data-slot="status-page"
      data-kind={kind}
      className={cn(
        "flex justify-center",
        fullPage ? "min-h-svh items-center bg-background p-6" : "p-4 md:p-8",
        className,
      )}
    >
      <div className="flex w-full max-w-lg min-w-0 flex-col items-center gap-5">
        {copy.code && size === "md" ? (
          <p
            aria-hidden
            className="font-mono text-xs tracking-[0.3em] text-muted-foreground"
          >
            {copy.code}
          </p>
        ) : null}
        <EmptyState
          headingLevel={fullPage ? "h1" : "h2"}
          size={size}
          live
          bordered={false}
          icon={ICON[kind]}
          tone={copy.tone}
          title={title ?? copy.title}
          description={description ?? copy.description}
          actions={actions === undefined ? ids.map(render) : actions}
          className="p-0 md:p-0"
        />
        {suggestions?.length ? (
          <nav aria-label="Suggested pages" className="w-full">
            <p className="mb-1.5 text-center text-xs font-medium text-muted-foreground">
              Maybe you were looking for
            </p>
            <ul className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <li key={`${s.label}-${s.href}`}>
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={s.href}>{s.label}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {reference ? (
          <p className="flex max-w-full min-w-0 items-center gap-1 text-xs text-muted-foreground">
            <span className="shrink-0">Reference</span>
            <code className="min-w-0 truncate font-mono text-foreground">
              {reference}
            </code>
            <CopyButton
              value={reference}
              label="Copy reference"
              className="shrink-0"
            />
          </p>
        ) : null}
      </div>
    </Root>
  );
}
