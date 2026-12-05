"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Collapse } from "@/registry/bases/radix/components/collapse";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  READINESS,
  readinessHeadline,
  type ReadinessItem,
  summarizeReadiness,
  visibleReadiness,
} from "@/registry/bases/radix/components/readiness-checklist-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type {
  ReadinessItem,
  ReadinessState,
} from "@/registry/bases/radix/components/readiness-checklist-logic";

export type ReadinessAction = {
  label: string;
  /** Accessible name when the visible label is short ("Fix"). */
  ariaLabel?: string;
  onClick?: () => void;
  href?: string;
};

export type ReadinessChecklistItem = ReadinessItem & {
  action?: ReadinessAction;
  /** The whole row opens the thing checked done or not. */
  onOpen?: () => void;
  /** The row's thing is the one open on the page. */
  current?: boolean;
};

export function ReadinessChecklist({
  title,
  items,
  loading,
  compact,
  summary = true,
  collapseWhenDone = true,
  strikeDone = false,
  empty = "Nothing to check yet.",
  readyText,
  headerAction,
  className,
}: {
  title?: string;
  items: readonly ReadinessChecklistItem[];
  loading?: boolean;
  /** Single-line rows, details hidden. */
  compact?: boolean;
  /** Headline and progress bar above the list. */
  summary?: boolean;
  /** When every check passed, show only the summary until expanded. */
  collapseWhenDone?: boolean;
  /** Finished checks read as done: label crossed out. What is left to do stands out. */
  strikeDone?: boolean;
  empty?: ReactNode;
  /** Headline when only warnings are left, e.g. "Ready to go live". */
  readyText?: string;
  /** A control at the end of the header, e.g. a Dismiss button for a card that can be put away. */
  headerAction?: ReactNode;
  className?: string;
}) {
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // Both toggles stay mounted (inside Collapse), so focus follows the user to
  // the one that just became available.
  const showRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);
  const userToggled = useRef(false);
  useEffect(() => {
    if (!userToggled.current) return;
    (expanded ? hideRef : showRef).current?.focus();
  }, [expanded]);
  const toggleExpanded = (next: boolean) => {
    userToggled.current = true;
    setExpanded(next);
  };
  const stats = summarizeReadiness(items);
  const collapsed = collapseWhenDone && stats.allDone && !expanded;
  const filterable = !compact && stats.done > 0 && !stats.allDone;
  const hideable = collapseWhenDone && stats.allDone && expanded;
  const hasRows = !loading && items.length > 0;
  const openCount = visibleReadiness(items, true).length;

  return (
    <section
      data-slot="readiness-checklist"
      aria-label={title ?? "Readiness"}
      aria-busy={loading || undefined}
      className={cn(
        "min-w-0 rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      {summary || title ? (
        <header
          className={cn(
            "grid gap-2 px-4 py-3",
            // With rows, the first visible row draws the divider itself so it
            // survives the first rows collapsing away.
            !hasRows && "border-b border-edge",
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {title ? (
              <h3 className="min-w-0 flex-1 truncate text-sm font-medium">
                {title}
              </h3>
            ) : null}
            {summary && !loading ? (
              <p
                className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums"
                aria-live="polite"
              >
                {readinessHeadline(stats, readyText)}
              </p>
            ) : null}
            {headerAction}
          </div>
          {summary && !loading && stats.total > 0 ? (
            <ProgressBar
              label={`${title ?? "Readiness"} progress`}
              value={stats.percent}
              showValue={false}
            />
          ) : null}
        </header>
      ) : null}

      {loading ? (
        <output aria-busy="true" className="grid gap-3 p-4">
          <span className="sr-only">Loading checks</span>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </output>
      ) : items.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <>
          <div className={cn(!summary && !title && "-mt-px")}>
            <Collapse open={collapsed}>
              <div className="flex items-center gap-2 border-t border-edge px-4 py-3 text-sm">
                <span className="min-w-0 flex-1 text-muted-foreground">
                  {stats.allDone
                    ? "Every check passed."
                    : readinessHeadline(stats, readyText)}
                </span>
                <Button
                  ref={showRef}
                  size="sm"
                  variant="ghost"
                  aria-expanded={false}
                  onClick={() => toggleExpanded(true)}
                >
                  Show checks
                </Button>
              </div>
            </Collapse>
            <Collapse open={!collapsed}>
              <ul>
                {items.map((item) => (
                  <ChecklistRow
                    key={item.id}
                    item={item}
                    compact={compact}
                    strikeDone={strikeDone}
                    hidden={onlyOpen && !isOpenItem(item)}
                  />
                ))}
              </ul>
            </Collapse>
          </div>
          <Collapse open={filterable || hideable}>
            <footer className="flex items-center gap-2 border-t border-edge px-4 py-2">
              {filterable ? (
                <p
                  className="min-w-0 flex-1 truncate text-xs text-muted-foreground tabular-nums"
                  aria-live="polite"
                >
                  {onlyOpen
                    ? `Showing ${openCount} open of ${items.length}`
                    : `${openCount} open, ${items.length - openCount} finished`}
                </p>
              ) : (
                <span className="flex-1" />
              )}
              {filterable ? (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-pressed={onlyOpen}
                  onClick={() => setOnlyOpen((v) => !v)}
                >
                  {onlyOpen ? "Show all checks" : "Show open only"}
                </Button>
              ) : (
                <Button
                  ref={hideRef}
                  size="sm"
                  variant="ghost"
                  aria-expanded
                  onClick={() => toggleExpanded(false)}
                >
                  Hide checks
                </Button>
              )}
            </footer>
          </Collapse>
        </>
      )}
    </section>
  );
}

const isOpenItem = (item: ReadinessItem) =>
  item.state !== "done" && item.state !== "skipped";

function ChecklistRow({
  item,
  compact,
  strikeDone,
  hidden,
}: {
  item: ReadinessChecklistItem;
  compact?: boolean;
  strikeDone?: boolean;
  hidden?: boolean;
}) {
  const s = READINESS[item.state];
  const Icon = s.icon;
  const muted = item.state === "done" || item.state === "skipped";
  const label = (
    <>
      {item.label}
      <span className="sr-only"> — {s.word}</span>
    </>
  );
  const labelClass = cn(
    "text-sm",
    muted && "text-muted-foreground",
    strikeDone && item.state === "done" && "line-through",
  );
  return (
    <li
      data-slot="readiness-item"
      data-state={item.state}
      data-current={item.current ? "true" : undefined}
    >
      <Collapse open={!hidden}>
        <div
          className={cn(
            "relative flex min-w-0 items-start gap-3 border-t border-edge px-4",
            compact ? "py-2" : "py-3",
            item.onOpen &&
              "hover:bg-accent/50 has-[[data-row-open]:focus-visible]:bg-accent/50 has-[[data-row-open]:focus-visible]:ring-2 has-[[data-row-open]:focus-visible]:ring-ring has-[[data-row-open]:focus-visible]:ring-inset",
            item.current &&
              "bg-accent/60 shadow-[inset_3px_0_0_var(--primary)]",
          )}
        >
          <Icon
            aria-hidden
            className={cn("mt-0.5 size-4 shrink-0", s.iconClassName)}
          />
          <div className="min-w-0 flex-1">
            {item.onOpen ? (
              // The button stretches over the row; the action button sits above it.
              <button
                type="button"
                data-row-open
                aria-current={item.current ? "true" : undefined}
                onClick={item.onOpen}
                className={cn(
                  labelClass,
                  "block w-full text-left break-words outline-none after:absolute after:inset-0 after:content-['']",
                )}
              >
                {label}
              </button>
            ) : (
              <p className={labelClass}>{label}</p>
            )}
            {item.detail && !compact ? (
              <p className="text-xs text-muted-foreground">{item.detail}</p>
            ) : null}
          </div>
          {item.action ? (
            <RowAction
              action={item.action}
              solid={strikeDone && item.state !== "done"}
            />
          ) : null}
        </div>
      </Collapse>
    </li>
  );
}

function RowAction({
  action,
  solid,
}: {
  action: ReadinessAction;
  solid?: boolean;
}) {
  const variant = solid ? "default" : "outline";
  if (action.href)
    return (
      <Button
        asChild
        size="sm"
        variant={variant}
        className="relative z-10 shrink-0"
      >
        <Link href={action.href} aria-label={action.ariaLabel}>
          {action.label}
        </Link>
      </Button>
    );
  return (
    <Button
      size="sm"
      variant={variant}
      className="relative z-10 shrink-0"
      aria-label={action.ariaLabel}
      onClick={action.onClick}
    >
      {action.label}
    </Button>
  );
}
