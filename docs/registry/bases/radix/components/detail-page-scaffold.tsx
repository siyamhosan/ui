"use client";

import type { ReactNode } from "react";

import { RefreshCwIcon } from "lucide-react";

import type { DetailHeaderProps } from "@/registry/bases/radix/components/detail-header";

import { Callout } from "@/registry/bases/radix/components/callout";
import { detailPageState } from "@/registry/bases/radix/components/detail-page-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { RecordPage } from "@/registry/bases/radix/components/record-page";

export type DetailPageScaffoldProps = {
  header: DetailHeaderProps;
  rail?: ReactNode;
  railLabel?: string;
  /** First load with nothing to show yet, shown as a skeleton header, body and rail. */
  loading?: boolean;
  /** Whether stale data is on screen; defaults to `!loading && !error`. */
  hasData?: boolean;
  /** Failure message: a full state with no data, a banner with data. */
  error?: string | null;
  onRetry?: () => void;
  retrying?: boolean;
  /** The record does not exist. Replaces the whole page. */
  notFound?: { title: string; description?: string; actions?: ReactNode };
  /** Banner copy when a refetch fails over stale data. */
  staleTitle?: string;
  /** Title of the full error state. */
  errorTitle?: string;
  children: ReactNode;
  className?: string;
};

export function DetailPageScaffold({
  header,
  rail,
  railLabel,
  loading,
  error,
  hasData = !loading && !error,
  onRetry,
  retrying,
  notFound,
  staleTitle = "Couldn't refresh this page",
  errorTitle = "Couldn't load this page",
  children,
  className,
}: DetailPageScaffoldProps) {
  const state = detailPageState({
    loading,
    notFound: Boolean(notFound),
    error,
    hasData,
  });
  const retry = onRetry ? (
    <LoadingButton
      size="sm"
      variant="outline"
      loading={Boolean(retrying)}
      loadingText="Retrying"
      onClick={onRetry}
    >
      <RefreshCwIcon aria-hidden />
      Try again
    </LoadingButton>
  ) : undefined;

  return (
    <div
      data-slot="detail-page-scaffold"
      data-state={state}
      className={className}
    >
      <RecordPage
        header={header}
        rail={state === "ready" || state === "loading" ? rail : undefined}
        railLabel={railLabel}
        loading={state === "loading"}
        notFound={
          state === "not-found" && notFound ? (
            <EmptyState
              size="md"
              headingLevel="h1"
              live
              title={notFound.title}
              description={notFound.description}
              actions={notFound.actions}
            />
          ) : undefined
        }
      >
        {state === "error" ? (
          <EmptyState
            size="md"
            live
            tone="error"
            title={errorTitle}
            description={error}
            actions={retry}
          />
        ) : (
          <>
            {error ? (
              <Callout tone="error" title={staleTitle} action={retry}>
                {error}
              </Callout>
            ) : null}
            {children}
          </>
        )}
      </RecordPage>
    </div>
  );
}
