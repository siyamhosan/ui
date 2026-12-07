"use client";

import { useEffect, useState } from "react";

import type { Blocker } from "@/registry/bases/radix/components/blocker-logic";

import { BlockerList } from "@/registry/bases/radix/components/blocker-list";
import { Collapse } from "@/registry/bases/radix/components/collapse";
import {
  dirtySummary,
  isSaveShortcut,
} from "@/registry/bases/radix/components/leave-guard-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

/** A blocker given as a sentence, plus the control to jump to. */
export type BarBlocker = {
  id: string;
  /** The sentence shown for the blocker. */
  text: string;
  /** The control to scroll to and focus. */
  fieldId?: string;
  /** Runs first, when the control is not on screen yet (another tab or row). */
  onGo?: () => void;
};

const MAX_ROWS = 3;

const asBlocker = (b: BarBlocker | Blocker): Blocker =>
  "text" in b ? { message: b.text, focusId: b.fieldId, onGo: b.onGo } : b;

export function UnsavedBar({
  dirty,
  dirtyCount,
  blockers = [],
  changes = [],
  saving = false,
  error,
  onSave,
  onDiscard,
  saveLabel = "Save changes",
  discardLabel = "Discard",
  disabledReason,
  sticky = true,
  shortcut = true,
  className,
}: {
  dirty: boolean;
  /** Number of changed fields, when known. */
  dirtyCount?: number;
  /** What stops the save; each names its field, and a click scrolls to and focuses it. */
  blockers?: readonly (BarBlocker | Blocker)[];
  /** The changes as plain sentences, e.g. "Visibility: turned on"; the first few show. */
  changes?: readonly string[];
  saving?: boolean;
  error?: string | null;
  onSave(): void;
  onDiscard(): void;
  saveLabel?: string;
  discardLabel?: string;
  /** Blocks Save and says why (e.g. "Fix 2 errors first"). */
  disabledReason?: string;
  sticky?: boolean;
  /** Ctrl/Cmd+S saves while the bar is showing. Default on. */
  shortcut?: boolean;
  className?: string;
}) {
  const open = dirty || saving;
  const blocked = Boolean(disabledReason) || blockers.length > 0;
  const [mod, setMod] = useState("Ctrl");
  useEffect(() => {
    if (/mac|iphone|ipad/i.test(navigator.platform)) setMod("⌘");
  }, []);

  useEffect(() => {
    if (!shortcut || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isSaveShortcut(e)) return;
      e.preventDefault();
      if (!saving && !blocked) onSave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, open, saving, blocked, onSave]);

  return (
    <Collapse
      open={open}
      data-slot="unsaved-bar"
      className={cn(sticky && "sticky bottom-3 z-20", className)}
    >
      <section
        aria-label="Unsaved changes"
        aria-busy={saving || undefined}
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-edge bg-card px-4 py-3 shadow-[var(--depth-md)]"
      >
        <div className="min-w-0 text-sm" aria-live="polite">
          <p className="font-medium">
            {saving
              ? "Saving…"
              : blockers.length > 0
                ? "Can’t save yet"
                : dirtySummary(dirtyCount)}
          </p>
          {blockers.length > 0 && !saving ? (
            <BlockerList
              blockers={blockers.map(asBlocker)}
              className="mt-0.5 grid gap-0.5"
            />
          ) : null}
          {changes.length > 0 && !saving ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {changes.slice(0, MAX_ROWS).join(" · ")}
              {changes.length > MAX_ROWS
                ? ` · and ${changes.length - MAX_ROWS} more`
                : ""}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : disabledReason ? (
            <p className="text-xs text-muted-foreground">{disabledReason}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={onDiscard}
          >
            {discardLabel}
          </Button>
          <LoadingButton
            type="button"
            size="sm"
            loading={saving}
            reason={
              blockers.length > 0 ? blockers.map(asBlocker) : disabledReason
            }
            kbd={shortcut ? `${mod} S` : undefined}
            onClick={onSave}
          >
            {saveLabel}
          </LoadingButton>
        </div>
      </section>
    </Collapse>
  );
}
