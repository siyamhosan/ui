"use client";

import type { ReactNode } from "react";

import {
  MaximizeIcon,
  MinusIcon,
  PlusIcon,
  Redo2Icon,
  Undo2Icon,
} from "lucide-react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  QueryBoundary,
  type QueryLike,
} from "@/registry/bases/radix/components/query-boundary";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import {
  canStepStudioZoom,
  SAVE_STATE,
  type SaveState,
  stepStudioZoom,
  type StudioZoom,
  toolPressed,
  zoomLabel,
} from "@/registry/bases/radix/components/studio-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Kbd } from "@/registry/bases/radix/ui/kbd";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type StudioTool = {
  id: string;
  label: string;
  icon: ReactNode;
  /** Shortcut hint only; the editor binds the key. */
  shortcut?: string;
  active?: boolean;
  /** Set false for one-shot actions so they get no aria-pressed. */
  toggle?: boolean;
  onSelect: () => void;
};

export function ToolButton({
  label,
  icon,
  shortcut,
  active,
  toggle,
  disabled,
  disabledReason,
  onSelect,
  className,
}: Omit<StudioTool, "id"> & {
  disabled?: boolean;
  /** Why the tool is unavailable; replaces the tooltip while disabled. */
  disabledReason?: string;
  className?: string;
}) {
  const pressed = toolPressed(toggle, active);
  const isOn = pressed === true;
  return (
    <IconButton
      data-slot="tool-button"
      tooltip
      tooltipLabel={
        disabled && disabledReason ? (
          disabledReason
        ) : (
          <span className="inline-flex items-center gap-2">
            {label}
            {shortcut ? <Kbd>{shortcut}</Kbd> : null}
          </span>
        )
      }
      variant={isOn ? "outline" : "ghost"}
      size="md"
      aria-label={label}
      aria-keyshortcuts={shortcut}
      aria-pressed={pressed}
      disabled={disabled}
      icon={icon}
      onClick={onSelect}
      className={cn(isOn && "bg-accent", className)}
    />
  );
}

export function StudioToolbar({
  leading,
  tools,
  middle,
  zoom,
  onZoom,
  onFit,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  saveState,
  onSave,
  saveDisabledReason,
  actions,
  label = "Editor tools",
  className,
}: {
  /** Before the tools: back link, document title. */
  leading?: ReactNode;
  tools?: readonly StudioTool[];
  /** After the zoom group, before the save area: mode switch, page picker. */
  middle?: ReactNode;
  /** Percent (100 = actual size) or "fit" while fitted. Omit to hide zoom. */
  zoom?: StudioZoom;
  onZoom?: (zoom: number) => void;
  /** Adds a Fit button next to the zoom readout. */
  onFit?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  saveState?: SaveState;
  /** Adds a Save button; it shows a busy state while `saveState` is "saving". */
  onSave?: () => void;
  /** Why Save is unavailable (nothing to save, no permission); disables it. */
  saveDisabledReason?: string;
  actions?: ReactNode;
  /** Accessible name of the toolbar. */
  label?: string;
  className?: string;
}) {
  const save = saveState ? SAVE_STATE[saveState] : null;
  return (
    <fieldset
      data-slot="studio-toolbar"
      aria-label={label}
      className={cn(
        "m-0 flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl border border-edge bg-surface px-2 py-1.5 shadow-[var(--depth-sm)] [&>*]:shrink-0",
        className,
      )}
    >
      {leading ? (
        <span className="flex items-center gap-2 pr-1">{leading}</span>
      ) : null}
      {tools?.map((t) => (
        <ToolButton key={t.id} {...t} />
      ))}
      {tools?.length ? <Sep /> : null}
      {onUndo || onRedo ? (
        <>
          <IconButton
            tooltip
            size="md"
            aria-label="Undo"
            icon={<Undo2Icon />}
            disabled={!canUndo}
            onClick={onUndo}
          />
          <IconButton
            tooltip
            size="md"
            aria-label="Redo"
            icon={<Redo2Icon />}
            disabled={!canRedo}
            onClick={onRedo}
          />
          <Sep />
        </>
      ) : null}
      {zoom !== undefined && onZoom ? (
        <>
          <IconButton
            tooltip
            size="md"
            aria-label="Zoom out"
            icon={<MinusIcon />}
            disabled={!canStepStudioZoom(zoom, -1)}
            onClick={() => onZoom(stepStudioZoom(zoom, -1))}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Zoom ${zoomLabel(zoom)}, reset to 100%`}
            onClick={() => onZoom(100)}
            className="min-w-14 tabular-nums"
          >
            {zoomLabel(zoom)}
          </Button>
          <IconButton
            tooltip
            size="md"
            aria-label="Zoom in"
            icon={<PlusIcon />}
            disabled={!canStepStudioZoom(zoom, 1)}
            onClick={() => onZoom(stepStudioZoom(zoom, 1))}
          />
          {onFit ? (
            <IconButton
              tooltip
              size="md"
              aria-label="Fit to screen"
              aria-pressed={zoom === "fit"}
              icon={<MaximizeIcon />}
              onClick={onFit}
            />
          ) : null}
        </>
      ) : null}
      {middle ? (
        <span className="flex items-center gap-2 pl-2">{middle}</span>
      ) : null}
      <span className="ml-auto flex items-center gap-2 pl-2">
        {save ? (
          <output aria-live="polite">
            <StatusBadge
              tone={save.tone}
              label={save.label}
              pulse={saveState === "saving"}
              density="compact"
            />
          </output>
        ) : null}
        {onSave ? (
          <Hint content={saveDisabledReason} disabled={!saveDisabledReason}>
            <span className={cn(saveDisabledReason && "cursor-not-allowed")}>
              <LoadingButton
                size="sm"
                loading={saveState === "saving"}
                loadingText="Saving"
                reason={saveDisabledReason}
                onClick={onSave}
              >
                Save
              </LoadingButton>
            </span>
          </Hint>
        ) : null}
        {actions}
      </span>
    </fieldset>
  );
}

function Sep() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-edge" />;
}

export function StudioBoundary<T>({
  query,
  label = "document",
  children,
}: {
  query: QueryLike<T>;
  label?: string;
  children: (data: T) => ReactNode;
}) {
  return (
    <QueryBoundary
      query={query}
      label={label}
      isEmpty={() => false}
      loading={
        <div aria-hidden className="grid gap-3">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      }
    >
      {children}
    </QueryBoundary>
  );
}
