"use client";

import { ImageIcon, RefreshCwIcon, Trash2Icon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { FileDropzone } from "@/registry/bases/radix/components/file-dropzone";
import {
  type PasteScope,
  pasteTarget,
} from "@/registry/bases/radix/components/file-dropzone-logic";
import {
  removeVisible,
  validateImage,
} from "@/registry/bases/radix/components/image-upload-logic";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const DEFAULT_ACCEPT = ["image/png", "image/jpeg", "image/webp"] as const;

export function ImageUpload({
  label,
  file,
  src,
  onChange,
  accept = DEFAULT_ACCEPT,
  maxBytes,
  progress,
  error,
  disabled,
  onRemove,
  removeLabel = "Remove",
  replaceLabel = "Replace",
  shape = "square",
  status,
  pasteScope,
  hideLabel = false,
  className,
}: {
  label: string;
  /** Keep the label for screen readers only (the row or card already shows it). */
  hideLabel?: boolean;
  file: File | null;
  /** Existing image URL, shown until a file replaces it. */
  src?: string | null;
  onChange: (file: File | null) => void;
  accept?: readonly string[];
  maxBytes?: number;
  /** 0-100 while uploading; null/undefined when idle. Locks the controls. */
  progress?: number | null;
  /** Error from the parent (upload failed). */
  error?: string | null;
  disabled?: boolean;
  /** Removes the stored image; without it a stored `src` shows no Remove button, since the API cannot delete it. */
  onRemove?: () => void;
  /** The stored image's remove button, e.g. "Use company logo", where removing it brings another back. */
  removeLabel?: string;
  /** The replace button, e.g. "Change". */
  replaceLabel?: string;
  /** The preview's frame: "circle" for a picture shown round (an avatar), cover-cropped like it. */
  shape?: "square" | "circle";
  /** Status line after the meta, e.g. "Uploaded 3 Nov" or "Saved". */
  status?: string;
  /** Where paste is accepted: the focused target (empty state only), the whole form, or the page; the last two also replace a shown image. */
  pasteScope?: PasteScope;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  const [dims, setDims] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const shown = url ?? src ?? null;
  useEffect(() => {
    setBroken(false);
    setDims(null);
  }, [shown]);
  const uploading = progress !== null && progress !== undefined;
  const locked = disabled || uploading;
  const problem = rejected ?? error ?? null;

  const take = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const why = validateImage(f, { accept, maxBytes });
    setRejected(why);
    if (!why) {
      setDims(null);
      setBroken(false);
      onChange(f);
    }
  };

  const latest = useRef(take);
  useEffect(() => {
    latest.current = take;
  });
  // The empty dropzone listens itself; a shown image is replaced from here.
  const filled = shown !== null;
  useEffect(() => {
    if (!filled || locked || !pasteScope || pasteScope === "self") return;
    const el = root.current;
    if (!el) return;
    const target = pasteTarget<Element | Window>(
      pasteScope,
      el,
      el.closest("form"),
    );
    const node = target === "window" ? window : target;
    const handle = (e: Event) => {
      const files = (e as ClipboardEvent).clipboardData?.files;
      if (files?.length) latest.current(Array.from(files));
    };
    node.addEventListener("paste", handle);
    return () => node.removeEventListener("paste", handle);
  }, [filled, locked, pasteScope]);

  return (
    <div
      ref={root}
      data-slot="image-upload"
      aria-busy={uploading || undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <span
        id={`${id}-label`}
        className={cn("text-sm font-medium", hideLabel && "sr-only")}
      >
        {label}
      </span>
      {shown ? (
        <div className="flex min-w-0 items-center gap-3 rounded-lg border border-edge bg-surface p-2 shadow-[var(--depth-sm)]">
          <span
            data-shape={shape}
            className={cn(
              "grid size-20 shrink-0 place-items-center overflow-hidden border border-edge bg-muted [background-image:conic-gradient(var(--color-muted)_25%,transparent_0_50%,var(--color-muted)_0_75%,transparent_0)] [background-size:12px_12px]",
              shape === "circle" ? "rounded-full" : "rounded-md",
            )}
          >
            {broken ? (
              <ImageIcon aria-hidden className="size-6 text-muted-foreground" />
            ) : (
              // Blob URLs cannot go through next/image.
              <img
                src={shown}
                alt={file ? `Preview of ${file.name}` : `Current ${label}`}
                onLoad={(e) =>
                  setDims(
                    `${e.currentTarget.naturalWidth} x ${e.currentTarget.naturalHeight}`,
                  )
                }
                onError={() => setBroken(true)}
                className={cn(
                  "size-full",
                  shape === "circle" ? "object-cover" : "object-contain",
                )}
              />
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="truncate text-sm font-medium">
              {file?.name ?? "Current image"}
            </span>
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {[
                file ? formatBytes(file.size) : null,
                dims,
                broken ? "Preview unavailable" : null,
                status ?? null,
              ]
                .filter(Boolean)
                .join(" · ") || "Stored image"}
            </span>
            {uploading ? (
              <ProgressBar value={progress} label={`Uploading ${label}`} />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  disabled={locked}
                  onClick={() => input.current?.click()}
                >
                  <RefreshCwIcon aria-hidden />
                  {replaceLabel}
                </Button>
                {removeVisible({ hasFile: !!file, hasOnRemove: !!onRemove }) ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    disabled={locked}
                    onClick={() => {
                      setRejected(null);
                      // A picked file is cleared first (back to the stored image); then onRemove.
                      if (file || !onRemove) onChange(null);
                      else onRemove();
                    }}
                  >
                    <Trash2Icon aria-hidden />
                    {file ? "Remove" : removeLabel}
                  </Button>
                ) : null}
              </div>
            )}
          </div>
          <input
            ref={input}
            type="file"
            className="sr-only"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            accept={accept.join(",")}
            disabled={locked}
            onChange={(e) => {
              take(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <FileDropzone
          multiple={false}
          accept={accept}
          disabled={locked}
          onFiles={take}
          pasteScope={pasteScope}
          title="Drop an image, paste, or click to browse"
          hint={`${accept.map((a) => a.replace("image/", "").toUpperCase()).join(", ")}${maxBytes ? ` · up to ${formatBytes(maxBytes)}` : ""}`}
        />
      )}
      <div aria-live="polite" className="min-h-0">
        {problem ? <Callout tone="error" title={problem} /> : null}
      </div>
    </div>
  );
}
