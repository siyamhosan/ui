"use client";

import type { ReactNode } from "react";

import { DownloadIcon, RefreshCwIcon } from "lucide-react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  effectiveStatus,
  EXPORT_STATUS,
  exportActions,
  type ExportStatus,
  normalizeStatus,
} from "@/registry/bases/radix/components/export-job-list-logic";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { ExportStatus } from "@/registry/bases/radix/components/export-job-list-logic";

export type ExportJob = {
  id: string;
  /** What was exported, e.g. "Orders, March". */
  label: string;
  /** File type shown as a chip, e.g. "csv", "pdf". */
  format: string;
  /** One of the known statuses, or any word mapped by `statusAlias`. */
  status: ExportStatus | (string & {});
  requestedBy?: string;
  createdAt: string;
  sizeBytes?: number;
  expiresAt?: string;
  /** 0-100 while running; omit for indeterminate. */
  percent?: number;
  /** Failure reason shown on a failed job. */
  error?: string;
};

export function ExportJobList({
  jobs,
  loading,
  error,
  onRetry,
  onDownload,
  onRetryJob,
  retryingId,
  downloadingId,
  statusAlias,
  retryOn,
  now,
  empty,
  className,
}: {
  jobs: readonly ExportJob[];
  loading?: boolean;
  error?: string | null;
  /** Reload the list after a load error. */
  onRetry?: () => void;
  onDownload: (id: string) => void;
  /** Request a failed or expired export again. */
  onRetryJob?: (id: string) => void;
  /** Job whose retry is in flight. */
  retryingId?: string | null;
  /** Job whose download is in flight. */
  downloadingId?: string | null;
  /** Maps your own status words onto the known ones, e.g. `{ completed: "ready" }`. */
  statusAlias?: Readonly<Record<string, ExportStatus>>;
  /** States that offer "Try again". Defaults to failed and expired. */
  retryOn?: readonly ExportStatus[];
  now?: Date;
  /** Replaces the default empty state, e.g. one with a "New export" action. */
  empty?: ReactNode;
  className?: string;
}) {
  const reference = now ?? new Date();
  return (
    <div data-slot="export-job-list" className={cn("min-w-0", className)}>
      <ViewState
        label="exports"
        count={loading ? 0 : jobs.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeletonRows={3}
        empty={
          empty ?? (
            <EmptyState
              size="md"
              title="No exports yet"
              description="Files you export appear here for a limited time."
            />
          )
        }
      >
        <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
          {jobs.map((job) => (
            <JobRow
              key={job.id}
              job={job}
              now={reference}
              retrying={retryingId === job.id}
              downloading={downloadingId === job.id}
              statusAlias={statusAlias}
              retryOn={retryOn}
              onDownload={onDownload}
              onRetry={onRetryJob}
            />
          ))}
        </ul>
      </ViewState>
    </div>
  );
}

function JobRow({
  job,
  now,
  retrying,
  downloading,
  statusAlias,
  retryOn,
  onDownload,
  onRetry,
}: {
  job: ExportJob;
  now: Date;
  retrying: boolean;
  downloading: boolean;
  statusAlias?: Readonly<Record<string, ExportStatus>>;
  retryOn?: readonly ExportStatus[];
  onDownload: (id: string) => void;
  onRetry?: (id: string) => void;
}) {
  const status = effectiveStatus(
    normalizeStatus(job.status, statusAlias),
    job.expiresAt,
    now,
  );
  const s = EXPORT_STATUS[status];
  const can = exportActions(status, retryOn);
  const size = job.sizeBytes === undefined ? null : formatBytes(job.sizeBytes);
  return (
    <li
      data-slot="export-job"
      data-status={status}
      className={cn(
        "grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:min-h-16",
        // Fixed status and action tracks keep every row on the same columns.
        "sm:grid-cols-[minmax(0,1fr)_7rem_8.5rem]",
      )}
    >
      <div className="col-span-2 grid min-w-0 gap-1 sm:col-span-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="min-w-0 truncate text-sm font-medium">{job.label}</p>
          <span className="shrink-0 rounded-sm border border-edge px-1 font-mono text-[11px] text-muted-foreground uppercase">
            {job.format}
          </span>
        </div>
        {/* One detail line for every state, so rows never change height. */}
        <div className="flex min-h-4 min-w-0 items-center gap-x-2 text-xs text-muted-foreground tabular-nums">
          {job.requestedBy ? (
            <span className="max-w-[40%] shrink-0 truncate">
              {job.requestedBy}
            </span>
          ) : null}
          <RelativeTime value={job.createdAt} now={now} className="shrink-0" />
          {status === "running" ? (
            <ProgressBar
              label={`${job.label} progress`}
              value={job.percent}
              className="max-w-40 min-w-16 flex-1"
            />
          ) : status === "failed" && job.error ? (
            <TruncatedText className="text-destructive">
              {job.error}
            </TruncatedText>
          ) : (
            <>
              {size ? <span className="shrink-0">{size}</span> : null}
              {status === "ready" && job.expiresAt ? (
                <span className="min-w-0 truncate">
                  Expires <RelativeTime value={job.expiresAt} now={now} />
                </span>
              ) : null}
            </>
          )}
        </div>
      </div>
      <div className="sm:justify-self-start">
        <StatusBadge
          tone={s.tone}
          label={s.label}
          live={status === "running"}
        />
      </div>
      <div className="flex sm:justify-end">
        {can.download ? (
          <LoadingButton
            size="sm"
            variant="outline"
            className="sm:w-full"
            loading={downloading}
            loadingText="Preparing"
            onClick={() => onDownload(job.id)}
          >
            <DownloadIcon aria-hidden />
            Download
            <span className="sr-only"> {job.label}</span>
          </LoadingButton>
        ) : null}
        {can.retry && onRetry ? (
          <LoadingButton
            size="sm"
            variant="outline"
            className="sm:w-full"
            loading={retrying}
            loadingText="Requesting"
            onClick={() => onRetry(job.id)}
          >
            <RefreshCwIcon aria-hidden />
            Try again
            <span className="sr-only"> {job.label}</span>
          </LoadingButton>
        ) : null}
      </div>
    </li>
  );
}
