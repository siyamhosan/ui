"use client";

import { type ReactNode, useEffect, useRef } from "react";

import {
  type AuthStep,
  shouldRestoreFocus,
  stepPercent,
  stepText,
} from "@/registry/bases/radix/components/auth-form-page-logic";
import {
  Callout,
  type CalloutTone,
} from "@/registry/bases/radix/components/callout";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Card, CardContent } from "@/registry/bases/radix/ui/card";

export type AuthFormPageProps = {
  title: string;
  description?: ReactNode;
  /** Product mark above the card; fully custom and wins over `brand`. */
  header?: ReactNode;
  /** Product name and tagline with an optional right-hand control (theme toggle). */
  brand?: { name: string; tagline?: string; action?: ReactNode };
  step?: AuthStep;
  alert?: { tone: CalloutTone; title: string; body?: ReactNode };
  /** Who is signed in, with a way out (re-auth and enrol screens). */
  identity?: { label: string; onSignOut(): void; signOutLabel?: string };
  /** Secondary links under the card: recovery, back to sign-in. */
  footer?: ReactNode;
  /** The form is submitting: every control in the form is disabled (including ones mounted meanwhile) and the card is busy. */
  pending?: boolean;
  /** Centered full-height page (default) or just the card, for embedding. */
  fullPage?: boolean;
  children: ReactNode;
  className?: string;
};

export function AuthFormPage({
  title,
  description,
  header,
  brand,
  step,
  alert,
  identity,
  footer,
  pending,
  fullPage = true,
  children,
  className,
}: AuthFormPageProps) {
  const Root = fullPage ? "main" : "div";
  const lastFocus = useRef<HTMLElement | null>(null);
  const wasPending = useRef(false);
  // A disabled fieldset covers inputs mounted while pending; the browser blurs
  // the focused control, so put focus back when the submit settles.
  useEffect(() => {
    const restore = shouldRestoreFocus({
      wasPending: wasPending.current,
      pending: Boolean(pending),
      activeIsBody: document.activeElement === document.body,
      hasLast: Boolean(lastFocus.current?.isConnected),
    });
    wasPending.current = Boolean(pending);
    if (restore) lastFocus.current?.focus();
  }, [pending]);
  return (
    <Root
      data-slot="auth-form-page"
      className={cn(
        fullPage &&
          "flex min-h-svh items-center justify-center bg-background p-6",
        className,
      )}
    >
      <div className="flex w-full max-w-md min-w-0 flex-col gap-5">
        {header ??
          (brand ? (
            <div
              data-slot="auth-form-brand"
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xl font-semibold text-balance">
                  {brand.name}
                </p>
                {brand.tagline ? (
                  <p className="text-sm text-muted-foreground">
                    {brand.tagline}
                  </p>
                ) : null}
              </div>
              {brand.action}
            </div>
          ) : null)}
        <Card aria-busy={pending || undefined}>
          <CardContent className="flex min-w-0 flex-col gap-5">
            {step ? (
              <div className="grid gap-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {stepText(step)}
                </p>
                <ProgressBar
                  label="Setup progress"
                  value={stepPercent(step)}
                  showValue={false}
                />
              </div>
            ) : null}
            <div className="grid gap-1">
              <h1 className="text-xl font-semibold text-balance">{title}</h1>
              {description ? (
                <p className="text-sm text-pretty text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
            {alert ? (
              <Callout tone={alert.tone} title={alert.title}>
                {alert.body}
              </Callout>
            ) : null}
            <fieldset
              disabled={pending}
              data-slot="auth-form-fields"
              className="flex min-w-0 flex-col gap-4"
              onFocusCapture={(e) => {
                lastFocus.current = e.target;
              }}
            >
              {children}
            </fieldset>
          </CardContent>
        </Card>
        {identity ? (
          <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted-foreground">
            <span className="min-w-0 truncate">
              Signed in as{" "}
              <span className="font-medium text-foreground">
                {identity.label}
              </span>
            </span>
            <Button variant="link" size="sm" onClick={identity.onSignOut}>
              {identity.signOutLabel ?? "Sign out"}
            </Button>
          </p>
        ) : null}
        {footer ? (
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </Root>
  );
}
