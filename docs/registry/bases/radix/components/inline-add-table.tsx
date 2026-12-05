"use client";

import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  addRow,
  canAddRow,
  canRemoveRow,
  countCaption,
  moveRow,
  removeRow,
  reorderDelta,
  type RowErrors,
  type RowKeyed,
  updateRow,
  validateRows,
} from "@/registry/bases/radix/components/repeatable-rows-logic";
import {
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type CellInputProps = {
  "aria-label": string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

export type InlineColumn<T> = {
  id: string;
  header: string;
  /** Tailwind width class for the column, e.g. "w-40". */
  width?: string;
  /** Editable cell. Spread `inputProps` on the input. */
  cell(
    row: T,
    ctx: { inputProps: CellInputProps; update(patch: Partial<T>): void },
  ): ReactNode;
};

export function InlineAddTable<T extends RowKeyed>({
  label,
  columns,
  rows,
  onChange,
  makeRow,
  validate,
  showErrors = false,
  min,
  max,
  itemLabel = "row",
  addLabel,
  emptyTitle,
  fixed = false,
  reorderable = false,
  disabled,
  className,
}: {
  label: string;
  columns: readonly InlineColumn<T>[];
  rows: readonly T[];
  onChange(rows: T[]): void;
  makeRow(): T;
  /** Errors keyed by column id. */
  validate?(row: T, index: number): RowErrors;
  showErrors?: boolean;
  min?: number;
  max?: number;
  itemLabel?: string;
  addLabel?: string;
  emptyTitle?: string;
  /** A fixed set of rows: no Add row, no Remove column. */
  fixed?: boolean;
  /** Move buttons per row and Alt+Up/Down in a row, as in LayerList. */
  reorderable?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const limits = { min, max };
  const uid = useId();
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const { announcement, noteRemoval } = useFocusAfterRemoval({
    listRef: bodyRef,
    containerRef: boxRef,
    count: rows.length,
  });
  const errors = useMemo(
    () => (validate ? validateRows(rows, validate) : new Map()),
    [rows, validate],
  );
  const addable = !fixed && canAddRow(rows.length, limits);
  const removable = canRemoveRow(rows.length, limits);

  useEffect(() => {
    if (!focusId) return;
    bodyRef.current
      ?.querySelector<HTMLElement>(
        `[data-row-id="${focusId}"] input, [data-row-id="${focusId}"] [role=combobox]`,
      )
      ?.focus();
    setFocusId(null);
  }, [focusId]);

  const [moved, setMoved] = useState("");
  // DOM reordering drops focus; remember the focused element and restore it.
  const refocus = useRef<{ el: HTMLElement; rowId: string } | null>(null);
  useEffect(() => {
    const pending = refocus.current;
    refocus.current = null;
    if (!pending) return;
    const row = bodyRef.current?.querySelector<HTMLElement>(
      `[data-row-id="${pending.rowId}"]`,
    );
    const usable =
      pending.el.isConnected && !pending.el.matches(":disabled")
        ? pending.el
        : row?.querySelector<HTMLElement>("input, [role=combobox]");
    usable?.focus();
  }, [rows]);
  const move = (id: string, delta: number, index: number) => {
    const next = moveRow(rows, id, delta);
    const active = document.activeElement;
    if (active instanceof HTMLElement && bodyRef.current?.contains(active))
      refocus.current = { el: active, rowId: id };
    onChange(next);
    setMoved("");
    const to = next.findIndex((r) => r.id === id) + 1;
    if (to !== index + 1)
      setMoved(`${itemLabel} ${index + 1} moved to position ${to}`);
  };
  const onRowKeyDown = (
    e: KeyboardEvent<HTMLTableRowElement>,
    row: T,
    index: number,
  ) => {
    const delta = reorderable && !disabled ? reorderDelta(e.key, e.altKey) : 0;
    if (!delta) return;
    // Alt+Arrow opens and navigates comboboxes and selects; leave them alone.
    if (
      e.target instanceof HTMLElement &&
      e.target.closest(
        "[role=combobox], [role=listbox], [aria-haspopup], [aria-expanded=true], select",
      )
    )
      return;
    e.preventDefault();
    move(row.id, delta, index);
  };

  const add = () => {
    const row = makeRow();
    onChange(addRow(rows, row, limits));
    setFocusId(row.id);
  };

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      data-slot="inline-add-table"
      className={cn("grid min-w-0 gap-2 outline-none", className)}
    >
      <div className="min-w-0 rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
        <Table aria-label={label} className="min-w-[32rem]">
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.id} className={c.width}>
                  {c.header}
                </TableHead>
              ))}
              {fixed && !reorderable ? null : (
                <TableHead className={reorderable ? "w-24" : "w-10"}>
                  <span className="sr-only">Row actions</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody ref={bodyRef}>
            {rows.map((row, i) => {
              const rowErrors = (showErrors && errors.get(row.id)) || {};
              return (
                <TableRow
                  key={row.id}
                  data-row-id={row.id}
                  data-slot="action-row"
                  className="align-top"
                  onKeyDown={(e) => onRowKeyDown(e, row, i)}
                >
                  {columns.map((c) => {
                    const message = rowErrors[c.id];
                    const errId = `${uid}-${row.id}-${c.id}`;
                    return (
                      <TableCell key={c.id} className="align-top">
                        {c.cell(row, {
                          update: (patch) =>
                            onChange(updateRow(rows, row.id, patch)),
                          inputProps: {
                            "aria-label": `${c.header}, ${itemLabel} ${i + 1}`,
                            ...(message
                              ? {
                                  "aria-invalid": true as const,
                                  "aria-describedby": errId,
                                }
                              : {}),
                          },
                        })}
                        {message ? (
                          <p
                            id={errId}
                            className="mt-1 text-xs text-destructive"
                          >
                            {message}
                          </p>
                        ) : null}
                      </TableCell>
                    );
                  })}
                  {fixed && !reorderable ? null : (
                    <TableCell className="align-top">
                      <span className="flex items-center gap-0.5">
                        {reorderable ? (
                          <>
                            <IconButton
                              aria-label={`Move ${itemLabel} ${i + 1} up`}
                              icon={<ArrowUpIcon />}
                              tooltip
                              size="xs"
                              disabled={disabled || i === 0}
                              onClick={() => move(row.id, -1, i)}
                            />
                            <IconButton
                              aria-label={`Move ${itemLabel} ${i + 1} down`}
                              icon={<ArrowDownIcon />}
                              tooltip
                              size="xs"
                              disabled={disabled || i === rows.length - 1}
                              onClick={() => move(row.id, 1, i)}
                            />
                          </>
                        ) : null}
                        {fixed ? null : (
                          <IconButton
                            aria-label={`Remove ${itemLabel} ${i + 1}`}
                            icon={<Trash2Icon />}
                            tooltip
                            size="xs"
                            disabled={disabled || !removable}
                            onClick={() => {
                              setMoved("");
                              noteRemoval(i, `${itemLabel} ${i + 1}`);
                              onChange(removeRow(rows, row.id, limits));
                            }}
                          />
                        )}
                      </span>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <EmptyState
            bordered={false}
            title={emptyTitle ?? `No ${itemLabel}s yet`}
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {fixed ? (
          <span />
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || !addable}
            onClick={add}
          >
            <PlusIcon aria-hidden /> {addLabel ?? `Add ${itemLabel}`}
          </Button>
        )}
        <p className="text-xs text-muted-foreground tabular-nums">
          {countCaption(rows.length, limits, itemLabel)}
        </p>
      </div>
      <RemovalAnnouncer message={moved || announcement} />
    </div>
  );
}
