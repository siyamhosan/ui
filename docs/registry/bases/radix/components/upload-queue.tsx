"use client";

import {
  CheckCircle2Icon,
  FileIcon,
  FileMusicIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  Loader2Icon,
  RotateCcwIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { FileDropzone } from "@/registry/bases/radix/components/file-dropzone";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import {
  type FileKind,
  fileKind,
  queueLine,
  splitFiles,
  summarizeQueue,
  type UploadStatus,
} from "@/registry/bases/radix/components/upload-queue-logic";
import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";
import { cn } from "@/registry/bases/radix/lib/utils";

export type UploadItem = {
  id: string;
  name: string;
  size: number;
  status: UploadStatus;
  /** 0-100 while uploading. */
  progress?: number;
  error?: string;
  /** MIME type, when known; otherwise the extension decides the icon. */
  type?: string;
  /** The picked file. Images get a real thumbnail from it. */
  file?: File;
};

const STATUS: Record<UploadStatus, { label: string; tone: StatusTone }> = {
  queued: { label: "Queued", tone: "neutral" },
  uploading: { label: "Uploading", tone: "info" },
  done: { label: "Uploaded", tone: "success" },
  error: { label: "Failed", tone: "error" },
};

const KIND_ICON: Record<FileKind, typeof FileIcon> = {
  image: FileIcon,
  pdf: FileTextIcon,
  video: FileVideoIcon,
  audio: FileMusicIcon,
  sheet: FileSpreadsheetIcon,
  other: FileIcon,
};

function useObjectUrl(file: File | undefined) {
  const [url, setUrl] = useState<string>();
  // Create and revoke in the same effect: under StrictMode the effect runs,
  // cleans up and runs again, so each URL is revoked only by its own cleanup.
  useEffect(() => {
    if (!file) {
      setUrl(undefined);
      return;
    }
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => {
      URL.revokeObjectURL(made);
      setUrl(undefined);
    };
  }, [file]);
  return url;
}

function FilePreview({ item }: { item: UploadItem }) {
  const kind = fileKind(item.name, item.type ?? item.file?.type);
  const url = useObjectUrl(kind === "image" ? item.file : undefined);
  if (url)
    // Local blob preview, so there is nothing for an image optimiser to do.
    return <img src={url} alt="" className="size-full object-cover" />;
  const Icon = KIND_ICON[kind];
  return <Icon className="size-4" />;
}

function UploadRow({
  item,
  preview,
  onRetry,
  onRemove,
  disabled,
}: {
  item: UploadItem;
  preview?: ReactNode;
  onRetry?(id: string): void;
  onRemove(id: string): void;
  disabled?: boolean;
}) {
  const s = STATUS[item.status];
  return (
    <li
      data-slot="upload-row"
      data-status={item.status}
      className="flex min-w-0 items-center gap-3 px-3 py-2.5"
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-edge bg-muted/50 text-muted-foreground"
      >
        {preview ?? <FilePreview item={item} />}
      </span>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex min-w-0 items-baseline gap-2">
          <TruncatedText className="text-sm font-medium">
            {item.name}
          </TruncatedText>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatBytes(item.size)}
          </span>
        </div>
        {/* Second line is always one row high so states never change the row height. */}
        <div className="flex h-5 min-w-0 items-center">
          {item.status === "uploading" ? (
            <ProgressBar
              label={`Uploading ${item.name}`}
              value={item.progress}
              className="w-full max-w-xs"
            />
          ) : item.status === "error" ? (
            <TruncatedText className="text-xs text-destructive">
              {item.error ?? "Upload failed"}
            </TruncatedText>
          ) : (
            <p className="truncate text-xs text-muted-foreground">
              {item.status === "done" ? "Uploaded" : "Waiting in queue"}
            </p>
          )}
        </div>
      </div>
      <StatusBadge
        tone={s.tone}
        label={s.label}
        density="compact"
        className="hidden shrink-0 sm:inline-flex"
      />
      <span className="sr-only sm:hidden">{s.label}</span>
      <div className="flex w-16 shrink-0 items-center justify-end">
        {item.status === "error" && onRetry ? (
          <IconButton
            aria-label={`Retry ${item.name}`}
            icon={<RotateCcwIcon />}
            tooltip
            disabled={disabled}
            onClick={() => onRetry(item.id)}
          />
        ) : null}
        <IconButton
          aria-label={
            item.status === "uploading"
              ? `Cancel ${item.name}`
              : `Remove ${item.name}`
          }
          icon={<XIcon />}
          tooltip
          disabled={disabled}
          onClick={() => onRemove(item.id)}
        />
      </div>
    </li>
  );
}

export function UploadQueue({
  items,
  onFiles,
  onRetry,
  onRemove,
  accept,
  maxSizeBytes,
  multiple,
  renderPreview,
  hint,
  disabled,
  className,
}: {
  items: readonly UploadItem[];
  onFiles(files: File[]): void;
  onRetry?(id: string): void;
  onRemove(id: string): void;
  /** MIME types, "image/*" or ".ext". */
  accept?: readonly string[];
  maxSizeBytes?: number;
  multiple?: boolean;
  /** Thumbnail for a row, e.g. an <img>. Defaults to a file icon. */
  renderPreview?(item: UploadItem): ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const [rejected, setRejected] = useState<{ name: string; reason: string }[]>(
    [],
  );
  const sum = summarizeQueue(items);
  const handle = (files: File[]) => {
    const r = splitFiles(files, { accept, maxSizeBytes });
    setRejected(r.rejected);
    if (r.accepted.length) onFiles(r.accepted);
  };
  return (
    <div
      data-slot="upload-queue"
      aria-busy={sum.active > 0 || undefined}
      className={cn("grid min-w-0 gap-3", className)}
    >
      <FileDropzone
        onFiles={handle}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        hint={hint}
      />
      {rejected.length ? (
        <Callout
          tone="warning"
          title={`${rejected.length} ${rejected.length === 1 ? "file was" : "files were"} not added`}
          dismissible
          onDismiss={() => setRejected([])}
        >
          <ul className="list-disc pl-4">
            {rejected.map((r) => (
              <li key={`${r.name}-${r.reason}`} className="break-words">
                {r.name}: {r.reason}
              </li>
            ))}
          </ul>
        </Callout>
      ) : null}
      {items.length ? (
        <div className="grid gap-2">
          <div className="flex h-6 items-center gap-3">
            <p
              aria-live="polite"
              className="flex shrink-0 items-center gap-1.5 text-sm font-medium tabular-nums"
            >
              <span className="grid size-4 place-items-center" aria-hidden>
                {sum.active > 0 ? (
                  <Loader2Icon className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none" />
                ) : sum.settled && sum.failed ? (
                  <TriangleAlertIcon className="size-4 text-destructive" />
                ) : sum.settled ? (
                  <CheckCircle2Icon className="size-4 text-success" />
                ) : null}
              </span>
              {queueLine(sum)}
            </p>
            <ProgressBar
              label="Overall upload progress"
              value={sum.percent}
              tone={!sum.settled ? "default" : sum.failed ? "error" : "success"}
              className="min-w-0 flex-1"
            />
          </div>
          <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
            {items.map((item) => (
              <UploadRow
                key={item.id}
                item={item}
                preview={renderPreview?.(item)}
                onRetry={onRetry}
                onRemove={onRemove}
                disabled={disabled}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
