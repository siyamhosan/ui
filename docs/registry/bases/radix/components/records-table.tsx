import type { ReactNode } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";

export type RecordsColumn<T> = {
  id: string;
  header: string;
  /** Cell text; this is also what the copy button copies. */
  value(row: T): string;
  /** Adds a copy button to each cell; returns its accessible name. */
  copyLabel?(row: T): string;
  mono?: boolean;
  /** Custom cell content (e.g. a StatusBadge) instead of the plain text. */
  cell?(row: T): ReactNode;
  /** Width / alignment classes applied to the header, e.g. "w-20". */
  className?: string;
};

export function RecordsTable<T>({
  columns,
  rows,
  getKey,
  caption,
  emptyText = "No records",
  emptyDescription,
  className,
}: {
  columns: readonly RecordsColumn<T>[];
  rows: readonly T[];
  getKey(row: T): string;
  /** Screen-reader caption. */
  caption: string;
  /** Title of the empty state shown inside the table. */
  emptyText?: string;
  emptyDescription?: string;
  className?: string;
}) {
  return (
    <div
      data-slot="records-table"
      className={cn(
        "min-w-0 overflow-x-auto rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <table className="w-full min-w-[34rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-edge bg-muted/40">
          <tr>
            {columns.map((c) => (
              <th
                key={c.id}
                scope="col"
                className={cn(
                  "px-3 py-2 text-left text-xs font-medium text-muted-foreground",
                  c.className,
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-edge">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                <EmptyState
                  size="sm"
                  bordered={false}
                  title={emptyText}
                  description={emptyDescription}
                />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getKey(row)}>
                {columns.map((c) => {
                  const text = c.value(row);
                  return (
                    <td key={c.id} className="min-w-0 px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-1">
                        {c.cell ? (
                          c.cell(row)
                        ) : (
                          <TruncatedText
                            className={
                              c.mono ? "font-mono text-[13px]" : "text-xs"
                            }
                          >
                            {text}
                          </TruncatedText>
                        )}
                        {c.copyLabel ? (
                          <CopyButton
                            value={text}
                            label={c.copyLabel(row)}
                            className="shrink-0"
                          />
                        ) : null}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
