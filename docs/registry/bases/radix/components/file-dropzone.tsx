"use client";

import { UploadCloudIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import {
  type PasteScope,
  pasteTarget,
} from "@/registry/bases/radix/components/file-dropzone-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export function FileDropzone({
  onFiles,
  accept,
  multiple = true,
  disabled,
  title,
  hint,
  icon,
  variant = "zone",
  pasteScope = "self",
  className,
}: {
  onFiles(files: File[]): void;
  /** MIME types or extensions, e.g. ["image/png", ".csv"]. */
  accept?: readonly string[];
  multiple?: boolean;
  disabled?: boolean;
  title?: ReactNode;
  /** Small print under the title: allowed types, size limit. */
  hint?: ReactNode;
  icon?: ReactNode;
  /** `zone` is a large drop target; `button` is a compact "Choose file" button that still accepts drops. */
  variant?: "zone" | "button";
  /** Where Ctrl/Cmd+V pastes files: the zone when focused, its form, or the whole window. */
  pasteScope?: PasteScope;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const latest = useRef<(list: FileList | null | undefined) => void>(() => {});
  const hintId = `${id}-hint`;
  const [over, setOver] = useState(false);
  const emit = (list: FileList | null | undefined) => {
    const files = Array.from(list ?? []);
    if (files.length && !disabled)
      onFiles(multiple ? files : files.slice(0, 1));
  };
  useEffect(() => {
    latest.current = emit;
  });
  useEffect(() => {
    if (pasteScope === "self") return;
    const el = root.current;
    const target = pasteTarget<Element | Window>(
      pasteScope,
      el as Element,
      el?.closest("form") ?? null,
    );
    const node = target === "window" ? window : target;
    const handle = (e: Event) => {
      // Pastes inside the zone reach the React onPaste handler too.
      if (el?.contains(e.target as Node)) return;
      const files = (e as ClipboardEvent).clipboardData?.files;
      if (files?.length) latest.current(files);
    };
    node.addEventListener("paste", handle);
    return () => node.removeEventListener("paste", handle);
  }, [pasteScope]);

  if (variant === "button") {
    return (
      // The file input inside the label is the keyboard path.
      <span
        ref={root}
        data-slot="file-dropzone"
        data-variant="button"
        data-over={over || undefined}
        data-disabled={disabled || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          emit(e.dataTransfer.files);
        }}
        onPaste={(e) => emit(e.clipboardData.files)}
        className={cn(
          "inline-flex max-w-full min-w-0 flex-col items-start gap-1 rounded-md data-[over]:ring-2 data-[over]:ring-glow",
          className,
        )}
      >
        <Button
          asChild
          variant="outline"
          size="sm"
          className={cn(
            "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <label htmlFor={id}>
            <span aria-hidden className="[&_svg]:size-4">
              {icon ?? <UploadCloudIcon />}
            </span>
            <span className="truncate">{title ?? "Choose file"}</span>
            <input
              id={id}
              type="file"
              className="sr-only"
              multiple={multiple}
              accept={accept?.join(",")}
              disabled={disabled}
              aria-describedby={hint ? hintId : undefined}
              onChange={(e) => {
                emit(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </Button>
        {hint ? (
          <span
            id={hintId}
            className="text-xs text-pretty text-muted-foreground"
          >
            {hint}
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <label
      ref={root as React.RefObject<HTMLLabelElement>}
      htmlFor={id}
      data-slot="file-dropzone"
      data-over={over || undefined}
      data-disabled={disabled || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={(e) => {
        // Moving onto a child fires dragleave on the label; stay lit then.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        emit(e.dataTransfer.files);
      }}
      onPaste={(e) => emit(e.clipboardData.files)}
      className={cn(
        "flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed border-edge bg-surface px-4 py-6 text-center transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] hover:border-ring/50 has-[:focus-visible]:border-ring has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 data-[over]:border-glow data-[over]:bg-primary/5",
        className,
      )}
    >
      <span aria-hidden className="text-muted-foreground">
        {icon ?? <UploadCloudIcon className="size-6" />}
      </span>
      <span className="text-sm font-medium text-pretty">
        {title ?? "Drop files here, paste, or click to browse"}
      </span>
      {hint ? (
        <span id={hintId} className="text-xs text-pretty text-muted-foreground">
          {hint}
        </span>
      ) : null}
      <input
        id={id}
        type="file"
        className="sr-only"
        multiple={multiple}
        accept={accept?.join(",")}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => {
          emit(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

/** Opens the system file picker from an existing control, for when a FileDropzone does not fit. */
export function useFilePicker({
  onFiles,
  accept,
  multiple = false,
  label,
}: {
  onFiles(files: File[]): void;
  /** MIME types or extensions, e.g. ["application/json", ".json"]. */
  accept?: readonly string[];
  multiple?: boolean;
  /** What the picker is for, for screen readers. */
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      data-slot="file-picker"
      // Hidden from assistive tech: the button or menu item that calls `open()` is the accessible path.
      hidden
      tabIndex={-1}
      aria-hidden="true"
      aria-label={label}
      multiple={multiple}
      accept={accept?.join(",")}
      onChange={(e) => {
        const files = Array.from(e.currentTarget.files ?? []);
        e.currentTarget.value = "";
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
    />
  );
  return { open: () => ref.current?.click(), input };
}
