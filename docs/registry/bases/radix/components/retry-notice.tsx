"use client";

import type { ReactNode } from "react";

import { RefreshCwIcon } from "lucide-react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";

export function RetryButton({
  onRetry,
  retrying,
  children = "Try again",
}: {
  onRetry(): void;
  /** Shows the spinner and blocks a second click while the retry is in flight. */
  retrying?: boolean;
  children?: ReactNode;
}) {
  return (
    <LoadingButton
      size="sm"
      variant="outline"
      loading={Boolean(retrying)}
      loadingText="Retrying"
      onClick={onRetry}
    >
      <RefreshCwIcon aria-hidden />
      {children}
    </LoadingButton>
  );
}

export function RetryNotice({
  title,
  children,
  onRetry,
  retrying,
  retryLabel,
  tone = "warning",
  compact,
  className,
}: {
  title: ReactNode;
  /** The reason, usually the port's message. */
  children?: ReactNode;
  onRetry(): void;
  retrying?: boolean;
  /** Default "Try again". */
  retryLabel?: string;
  tone?: "warning" | "error";
  compact?: boolean;
  className?: string;
}) {
  return (
    <Callout
      tone={tone}
      title={title}
      compact={compact}
      className={className}
      action={
        <RetryButton onRetry={onRetry} retrying={retrying}>
          {retryLabel}
        </RetryButton>
      }
    >
      {children}
    </Callout>
  );
}
