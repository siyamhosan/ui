"use client";

import { FileIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { FileDropzone } from "@/registry/bases/radix/components/file-dropzone";
import {
  fileMeta,
  fileProblem,
  type UploadStatus,
} from "@/registry/bases/radix/components/file-field-logic";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import { cn } from "@/registry/bases/radix/lib/utils";

export function FileField({
  file,
  onFile,
  accept,
  maxBytes,
  hint,
  status,
  progress,
  uploadedLabel,
  error,
  ...chrome
}: Omit<FieldChrome, "hint"> & {
  file: File | null;
  /** Called with a valid file, or null on remove. */
  onFile(file: File | null): void;
  accept?: readonly string[];
  maxBytes?: number;
  /** Small print in the dropzone (types, size limit). */
  hint?: string;
  /** Upload lifecycle shown on the chip; uploading locks Remove. */
  status?: UploadStatus;
  /** 0-100 while uploading; omit for an indeterminate bar. */
  progress?: number;
  /** Replaces "Uploaded" in the finished line, e.g. "Saved to library". */
  uploadedLabel?: string;
}) {
  const meta = file
    ? fileMeta(file, { status, progress, uploadedLabel })
    : null;
  const [rejected, setRejected] = useState<string | null>(null);
  const shown = error ?? rejected;
  const pick = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = fileProblem(f, { accept, maxBytes });
    setRejected(problem);
    if (!problem) onFile(f);
  };
  return (
    <FormField {...chrome} error={shown}>
      {({ id, disabled, labelId: _labelId, ...aria }) =>
        file ? (
          <div
            id={id}
            data-slot="file-field"
            data-status={status ?? "idle"}
            aria-busy={meta?.busy || undefined}
            {...aria}
            className={cn(
              "flex min-w-0 items-center gap-2 rounded-lg border border-edge bg-surface p-2 pl-3 shadow-[var(--depth-sm)]",
              disabled && "opacity-60",
            )}
          >
            <FileIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {file.name}
              </span>
              <span className="block text-xs text-muted-foreground tabular-nums">
                {meta?.text}
              </span>
              {meta?.busy ? (
                <ProgressBar
                  value={meta.progress ?? undefined}
                  label={`Uploading ${file.name}`}
                />
              ) : null}
            </span>
            <IconButton
              aria-label="Remove file"
              tooltip
              disabled={disabled || meta?.busy}
              icon={<XIcon />}
              onClick={() => {
                setRejected(null);
                onFile(null);
              }}
            />
          </div>
        ) : (
          <div data-slot="file-field" {...aria}>
            <FileDropzone
              multiple={false}
              accept={accept}
              disabled={disabled}
              onFiles={pick}
              hint={hint}
              icon={rejected ? <RotateCcwIcon className="size-6" /> : undefined}
              title={
                rejected
                  ? "Try another file"
                  : "Drop a file here, or click to browse"
              }
            />
          </div>
        )
      }
    </FormField>
  );
}
