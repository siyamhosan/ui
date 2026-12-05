"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyPlusIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";

import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  addRow,
  canAddRow,
  canRemoveRow,
  countCaption,
  duplicateRow,
  moveRow,
  removeRow,
  reorderDelta,
  type RowErrors,
  type RowKeyed,
  shouldAnimateRows,
  updateRow,
  validateRows,
} from "@/registry/bases/radix/components/repeatable-rows-logic";
import {
  freshAnnouncement,
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { useFlip } from "@/registry/bases/radix/lib/use-flip";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type RepeatableRowContext<T> = {
  index: number;
  /** Per-field errors, only while `showErrors` is on. */
  errors: RowErrors;
  update(patch: Partial<T>): void;
};

export function RepeatableRowsEditor<T extends RowKeyed>({
  label,
  rows,
  onChange,
  makeRow,
  renderRow,
  validate,
  showErrors = false,
  min,
  max,
  itemLabel = "Row",
  addLabel,
  emptyTitle,
  emptyDescription,
  reorderable = true,
  addable: allowAdd = true,
  removable: allowRemove = true,
  compact = false,
  onDuplicate,
  disabled,
  disabledReason,
  className,
}: {
  /** Accessible name of the list. */
  label: string;
  rows: readonly T[];
  onChange(rows: T[]): void;
  /** Blank row with a fresh unique id. */
  makeRow(): T;
  renderRow(row: T, ctx: RepeatableRowContext<T>): ReactNode;
  validate?(row: T, index: number): RowErrors;
  /** Reveal validation errors (set after the first submit attempt). */
  showErrors?: boolean;
  min?: number;
  max?: number;
  /** Singular noun for headers and captions, e.g. "Phase". */
  itemLabel?: string;
  addLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Move up/down buttons and Alt+Up/Down on a row. Default on. */
  reorderable?: boolean;
  /** False hides Add: a fixed set of rows. */
  addable?: boolean;
  /** False hides Remove: a fixed set of rows. */
  removable?: boolean;
  /** One line per row, with no card header. Reorder animation switches off above 50 rows. */
  compact?: boolean;
  /** Adds a Duplicate button. Return the copy with a fresh unique id; it lands right after the source and honours `max`. */
  onDuplicate?(row: T): T;
  disabled?: boolean;
  /** Why the list is read-only; shown on the Add button. */
  disabledReason?: string;
  className?: string;
}) {
  const limits = { min, max };
  const listRef = useRef<HTMLOListElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  // Latest move announcement; a removal clears it so its own text is heard.
  const [moved, setMoved] = useState({ text: "", n: 0 });
  const register = useFlip(
    shouldAnimateRows(rows.length) ? rows.map((r) => r.id) : [],
  );
  const { announcement, noteRemoval: noteRemovalRaw } = useFocusAfterRemoval({
    listRef,
    containerRef: boxRef,
    count: rows.length,
  });
  const noteRemoval = (index: number, name: string) => {
    setMoved((m) => ({ text: "", n: m.n }));
    noteRemovalRaw(index, name);
  };
  const errors = useMemo(
    () => (validate ? validateRows(rows, validate) : new Map()),
    [rows, validate],
  );
  const noun = itemLabel.toLowerCase();
  const addable = allowAdd && canAddRow(rows.length, limits);
  const removable = canRemoveRow(rows.length, limits);

  const move = (id: string, delta: number, index: number, button = false) => {
    const next = moveRow(rows, id, delta);
    onChange(next);
    const to = next.findIndex((r) => r.id === id) + 1;
    if (to !== index + 1)
      setMoved((m) => ({
        text: `${itemLabel} ${index + 1} moved to position ${to}`,
        n: m.n + 1,
      }));
    // The pressed arrow disables itself at either end, which would drop focus
    // to <body>; hand it to the opposite arrow of the same (moved) row.
    if (button && to !== index + 1 && (to === 1 || to === next.length)) {
      const dir = to === 1 ? "down" : "up";
      requestAnimationFrame(() =>
        boxRef.current
          ?.querySelector<HTMLElement>(
            `button[aria-label="Move ${noun} ${to} ${dir}"]`,
          )
          ?.focus(),
      );
    }
  };

  const ctx = (
    row: T,
    index: number,
    rowErrors: RowErrors,
  ): RepeatableRowContext<T> => ({
    index,
    errors: rowErrors,
    update: (patch) => onChange(updateRow(rows, row.id, patch)),
  });

  const actions = (row: T, i: number) => (
    <div className="flex shrink-0 items-center gap-0.5">
      {reorderable ? (
        <>
          <IconButton
            aria-label={`Move ${noun} ${i + 1} up`}
            icon={<ArrowUpIcon />}
            tooltip
            size="xs"
            disabled={disabled || i === 0}
            onClick={() => move(row.id, -1, i, true)}
          />
          <IconButton
            aria-label={`Move ${noun} ${i + 1} down`}
            icon={<ArrowDownIcon />}
            tooltip
            size="xs"
            disabled={disabled || i === rows.length - 1}
            onClick={() => move(row.id, 1, i, true)}
          />
        </>
      ) : null}
      {onDuplicate ? (
        <IconButton
          aria-label={`Duplicate ${noun} ${i + 1}`}
          icon={<CopyPlusIcon />}
          tooltip
          size="xs"
          disabled={disabled || !canAddRow(rows.length, limits)}
          onClick={() =>
            onChange(duplicateRow(rows, row.id, onDuplicate(row), limits))
          }
        />
      ) : null}
      {allowRemove ? (
        <IconButton
          aria-label={`Remove ${noun} ${i + 1}`}
          icon={<Trash2Icon />}
          tooltip
          size="xs"
          disabled={disabled || !removable}
          onClick={() => {
            noteRemoval(i, `${noun} ${i + 1}`);
            onChange(removeRow(rows, row.id, limits));
          }}
        />
      ) : null}
    </div>
  );

  const onRowKeyDown = (
    e: KeyboardEvent<HTMLLIElement>,
    row: T,
    index: number,
  ) => {
    const delta = reorderable && !disabled ? reorderDelta(e.key, e.altKey) : 0;
    if (!delta) return;
    e.preventDefault();
    move(row.id, delta, index);
    // The row keeps its DOM node, so focus stays on the field that had it.
  };

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      data-slot="repeatable-rows-editor"
      className={cn("grid min-w-0 gap-3 outline-none", className)}
    >
      {rows.length === 0 ? (
        <EmptyState
          title={emptyTitle ?? `No ${noun}s yet`}
          description={emptyDescription}
          actions={
            addable ? (
              <ReasonButton
                type="button"
                size="sm"
                reason={
                  disabled
                    ? (disabledReason ?? "Editing is switched off here.")
                    : undefined
                }
                onClick={() => onChange(addRow(rows, makeRow(), limits))}
              >
                <PlusIcon aria-hidden /> {addLabel ?? `Add ${noun}`}
              </ReasonButton>
            ) : undefined
          }
        />
      ) : (
        <ol
          ref={listRef}
          aria-label={label}
          className={cn(
            "relative grid min-w-0",
            compact
              ? "divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
              : "gap-3",
          )}
        >
          {rows.map((row, i) => {
            const rowErrors = (showErrors && errors.get(row.id)) || {};
            return (
              <li
                key={row.id}
                ref={register(row.id)}
                // The shared focus-after-removal hook finds rows by this slot.
                data-slot="action-row"
                onKeyDown={(e) => onRowKeyDown(e, row, i)}
                className={cn(
                  "min-w-0",
                  !compact &&
                    "rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
                )}
              >
                {compact ? null : (
                  <div className="flex items-center justify-between gap-2 border-b border-edge px-3 py-1.5">
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {itemLabel} {i + 1}
                    </span>
                    {actions(row, i)}
                  </div>
                )}
                {compact ? (
                  <div className="flex min-w-0 items-start gap-2 px-2 py-1.5">
                    <span className="w-6 shrink-0 pt-2 text-right text-xs text-muted-foreground tabular-nums">
                      {i + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-start gap-2">
                      {renderRow(row, ctx(row, i, rowErrors))}
                    </div>
                    {actions(row, i)}
                  </div>
                ) : (
                  <div className="grid min-w-0 gap-3 p-3">
                    {renderRow(row, ctx(row, i, rowErrors))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {rows.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {allowAdd ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || !addable}
              onClick={() => onChange(addRow(rows, makeRow(), limits))}
            >
              <PlusIcon aria-hidden /> {addLabel ?? `Add ${noun}`}
            </Button>
          ) : null}
          <p className="text-xs text-muted-foreground tabular-nums">
            {countCaption(rows.length, limits, noun)}
          </p>
        </div>
      ) : null}
      <RemovalAnnouncer
        message={freshAnnouncement(moved.text, moved.n) || announcement}
      />
    </div>
  );
}
