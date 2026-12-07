"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import {
  allowOnceActive,
  beforeUnloadHandler,
  leaveDecision,
  shouldInterceptLink,
} from "@/registry/bases/radix/components/leave-guard-logic";

/** Guards a dirty page against reload, tab close and in-app navigation; the caller wires in-app navigation. */
export function useUnsavedLeaveGuard({
  dirty,
  interceptLinks = false,
  navigate = (href: string) => window.location.assign(href),
}: {
  dirty: boolean;
  interceptLinks?: boolean;
  navigate?(href: string): void;
}) {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const armedAt = useRef<number | null>(null);
  const skipUnload = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigateRef = useRef(navigate);
  useEffect(() => {
    navigateRef.current = navigate;
  });

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const allowOnce = useCallback(() => {
    armedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!dirty || !interceptLinks) return;
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (
        !shouldInterceptLink(
          e,
          {
            href: anchor.href,
            target: anchor.target,
            hasDownload: anchor.hasAttribute("download"),
          },
          { href: window.location.href },
        )
      )
        return;
      // Only a click that would have been held back spends the allowance, so an
      // unrelated link (new tab, hash link, download) cannot eat it.
      if (allowOnceActive(armedAt.current, Date.now())) {
        armedAt.current = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const href = anchor.href;
      setPending(() => () => navigateRef.current(href));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [dirty, interceptLinks]);

  useEffect(() => {
    if (!dirty) return;
    // `allowOnce()` also covers a full page load the caller starts after saving.
    const handler = (e: BeforeUnloadEvent) =>
      beforeUnloadHandler(
        !skipUnload.current && !allowOnceActive(armedAt.current, Date.now()),
      )(e);
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const guard = useCallback(
    (proceed: () => void) => {
      if (leaveDecision(dirty) === "proceed") proceed();
      else setPending(() => proceed);
    },
    [dirty],
  );

  const prompt: LeavePrompt = {
    open: pending !== null,
    onOpenChange: (open) => {
      if (!open) setPending(null);
    },
    onLeave: () => {
      const proceed = pending;
      setPending(null);
      // The person confirmed: a full page load must not raise the browser prompt as well.
      // Reset afterwards so a guard that stays mounted protects the next edit again.
      skipUnload.current = true;
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => {
        skipUnload.current = false;
      }, 2000);
      proceed?.();
    },
  };

  return { guard, prompt, allowOnce };
}

export type LeavePrompt = {
  open: boolean;
  onOpenChange(open: boolean): void;
  onLeave(): void;
};

export function LeaveGuardDialog({
  prompt,
  title = "Leave without saving?",
  description = "You have unsaved changes. If you leave now they will be lost.",
  leaveLabel = "Leave page",
  stayLabel = "Stay",
}: {
  prompt: LeavePrompt;
  title?: string;
  description?: string;
  leaveLabel?: string;
  stayLabel?: string;
}) {
  return (
    <ConfirmDialog
      open={prompt.open}
      onOpenChange={prompt.onOpenChange}
      destructive
      title={title}
      description={description}
      confirmLabel={leaveLabel}
      cancelLabel={stayLabel}
      // Leaving is not a result to report: navigation happens right away, so no result screen
      // and no waiting state (the dialog closes as the page changes).
      success={false}
      closeOnConfirm={false}
      onConfirm={() => {
        prompt.onOpenChange(false);
        prompt.onLeave();
      }}
    />
  );
}
