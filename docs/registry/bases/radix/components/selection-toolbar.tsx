"use client";

import { MoreHorizontalIcon, XIcon } from "lucide-react";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import {
  ANNOUNCE_DELAY_MS,
  announceSelection,
  barOffset,
  type SelectionAction,
  selectionLabel,
  shouldClearOnEscape,
  splitActions,
} from "@/registry/bases/radix/components/selection-toolbar-logic";
import { useIsMobile } from "@/registry/bases/radix/hooks/use-mobile";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Kbd } from "@/registry/bases/radix/ui/kbd";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export type { SelectionAction } from "@/registry/bases/radix/components/selection-toolbar-logic";

export type SelectionToolbarProps = {
  /** Number of selected rows. The bar shows only above zero. */
  count: number;
  total?: number;
  /** Plural noun, such as "projects". */
  noun?: string;
  nounSingular?: string;
  /** The selection covers every match, not just the loaded rows. */
  allMatching?: boolean;
  /** Extra context after the count, such as a sum. */
  meta?: ReactNode;
  actions: readonly SelectionAction[];
  /** Actions kept inline before the rest move to More. Defaults to 3, or 2 on a phone. */
  maxInline?: number;
  onClear: () => void;
  clearLabel?: string;
  /** Floating pill, a full-width bar docked to the bottom, or in the page flow. A phone always docks. */
  placement?: "floating" | "docked" | "inline";
  /** Clears on Escape. Defaults to on. */
  escToClear?: boolean;
  /** Escape only clears while focus is inside this element or on the page body. */
  scopeRef?: RefObject<HTMLElement | null>;
  /** Disables every action and Clear while a batch runs. */
  busy?: boolean;
  className?: string;
};

const EDITABLE = "input, textarea, select, [contenteditable='true']";
const OVERLAY =
  "[role='menu'], [role='listbox'], [role='dialog'][data-state='open']";

export function SelectionToolbar({
  count,
  total,
  noun,
  nounSingular,
  allMatching,
  meta,
  actions,
  maxInline,
  onClear,
  clearLabel = "Clear selection",
  placement = "floating",
  escToClear = true,
  scopeRef,
  busy,
  className,
}: SelectionToolbarProps) {
  const isPhone = useIsMobile();
  const barRef = useRef<HTMLDivElement>(null);
  const lastBox = useRef<HTMLElement | null>(null);
  const onClearRef = useRef(onClear);
  const busyRef = useRef(busy);
  useEffect(() => {
    onClearRef.current = onClear;
    busyRef.current = busy;
  });
  const visible = count > 0;
  const docked = placement !== "inline" && (isPhone || placement === "docked");
  const label = selectionLabel({
    count,
    total,
    noun,
    nounSingular,
    allMatching,
  });

  const [message, setMessage] = useState("");
  const prevCount = useRef(0);
  useEffect(() => {
    const text = announceSelection(prevCount.current, count);
    prevCount.current = count;
    if (text === null) return;
    const id = window.setTimeout(() => setMessage(text), ANNOUNCE_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [count]);

  useEffect(() => {
    if (!visible || !escToClear) return;
    const remember = (event: FocusEvent) => {
      const el = event.target as HTMLElement | null;
      if (el?.matches("[role='checkbox']") && !barRef.current?.contains(el))
        lastBox.current = el;
    };
    const onKey = (event: KeyboardEvent) => {
      if (busyRef.current) return;
      const target = event.target as HTMLElement | null;
      const scope = scopeRef?.current;
      if (scope && target !== document.body && !scope.contains(target)) return;
      if (
        !shouldClearOnEscape({
          key: event.key,
          defaultPrevented: event.defaultPrevented,
          targetInEditable: Boolean(target?.closest(EDITABLE)),
          openOverlay: Boolean(document.querySelector(OVERLAY)),
        })
      )
        return;
      onClearRef.current();
      const box = lastBox.current;
      requestAnimationFrame(() => {
        if (box?.isConnected) box.focus();
      });
    };
    document.addEventListener("focusin", remember);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("focusin", remember);
      document.removeEventListener("keydown", onKey);
    };
  }, [visible, escToClear, scopeRef]);

  useEffect(() => {
    const bar = barRef.current;
    if (!visible || !docked || !bar) return;
    const set = () =>
      document.body.style.setProperty(
        "--selection-bar-height",
        barOffset(bar.offsetHeight),
      );
    set();
    const observer = new ResizeObserver(set);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--selection-bar-height");
    };
  }, [visible, docked]);

  const limit = maxInline ?? (isPhone ? 2 : 3);
  const { inline, overflow } = splitActions(actions, limit);

  return (
    <>
      <div role="status" className="sr-only">
        {message}
      </div>
      {visible ? (
        <div
          ref={barRef}
          role="toolbar"
          aria-label="Selection actions"
          data-slot="selection-toolbar"
          data-placement={docked ? "docked" : placement}
          data-busy={busy || undefined}
          className={cn(
            "flex flex-wrap items-center gap-x-3 gap-y-2 border border-edge bg-popover px-3 py-2 text-sm text-popover-foreground",
            "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2",
            docked
              ? "fixed inset-x-0 bottom-0 z-40 rounded-t-xl border-x-0 border-b-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[var(--depth-lg)]"
              : placement === "floating"
                ? "fixed bottom-4 left-1/2 z-40 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full pl-4 shadow-[var(--depth-lg)]"
                : "rounded-lg bg-muted/40",
            className,
          )}
        >
          <span
            className="font-medium tabular-nums"
            data-slot="selection-label"
          >
            {label}
          </span>
          {meta ? (
            <span className="text-muted-foreground" data-slot="selection-meta">
              {meta}
            </span>
          ) : null}
          <div className="ml-auto flex items-center gap-1.5">
            {inline.map((action) => (
              <ActionButton key={action.id} action={action} busy={busy} />
            ))}
            {overflow.length > 0 ? (
              <ActionMenu
                label="More selection actions"
                groups={[
                  overflow.map((a) => ({
                    id: a.id,
                    label: a.label,
                    icon: a.icon,
                    destructive: a.destructive,
                    disabledReason: busy
                      ? "Wait for the current action to finish."
                      : typeof a.disabled === "string"
                        ? a.disabled
                        : a.disabled
                          ? "Not available."
                          : undefined,
                    onSelect: a.onSelect,
                  })),
                ]}
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label="More selection actions"
                  >
                    <MoreHorizontalIcon aria-hidden />
                    <span className="max-sm:sr-only">More</span>
                  </Button>
                }
              />
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              aria-keyshortcuts={escToClear ? "Escape" : undefined}
              onClick={onClear}
            >
              <XIcon aria-hidden />
              <span className="sr-only">{clearLabel}</span>
              {escToClear ? (
                <Kbd aria-hidden className="max-sm:hidden">
                  Esc
                </Kbd>
              ) : null}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function ActionButton({
  action,
  busy,
}: {
  action: SelectionAction;
  busy?: boolean;
}) {
  const Icon = action.icon;
  const reason =
    typeof action.disabled === "string" ? action.disabled : undefined;
  return (
    <ReasonButton
      type="button"
      size="sm"
      variant={
        action.destructive
          ? "danger-soft"
          : action.primary
            ? "default"
            : "outline"
      }
      reason={reason}
      disabled={
        busy || action.pending || (action.disabled === true ? true : undefined)
      }
      aria-busy={action.pending || undefined}
      onClick={action.onSelect}
    >
      {action.pending ? (
        <Spinner aria-label={undefined} aria-hidden />
      ) : Icon ? (
        <Icon aria-hidden />
      ) : null}
      {action.label}
    </ReasonButton>
  );
}
