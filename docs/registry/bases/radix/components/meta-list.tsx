"use client";

import { PencilIcon } from "lucide-react";
import * as React from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { cn } from "@/registry/bases/radix/lib/utils";

type Layout = "sheet" | "grid";

const LayoutContext = React.createContext<Layout>("sheet");

function isBlank(node: React.ReactNode): boolean {
  return (
    node === null ||
    node === undefined ||
    node === false ||
    (typeof node === "string" && node.trim() === "")
  );
}

type MetaListProps = React.ComponentProps<"dl"> & {
  /** sheet: aligned label rail + value rows. grid: label-above-value cells. */
  layout?: Layout;
  /** grid only. */
  columns?: 2 | 3 | 4;
  /** grid only. compact: tighter gaps and columns from a narrower width, for a card in a card grid. */
  density?: "comfortable" | "compact";
};

const GRID_COLS = {
  2: "@sm/ml:grid-cols-2",
  3: "@sm/ml:grid-cols-2 @3xl/ml:grid-cols-3",
  4: "@sm/ml:grid-cols-2 @3xl/ml:grid-cols-4",
} as const;

const GRID_COLS_COMPACT = {
  2: "@2xs/ml:grid-cols-2",
  3: "@2xs/ml:grid-cols-2 @xl/ml:grid-cols-3",
  4: "@2xs/ml:grid-cols-2 @xl/ml:grid-cols-4",
} as const;

function MetaList({
  layout = "sheet",
  columns = 2,
  density = "comfortable",
  className,
  ...props
}: MetaListProps) {
  const compact = density === "compact";
  return (
    // The container must be an ancestor of the elements that query it.
    <LayoutContext.Provider value={layout}>
      <div className="@container/ml w-full min-w-0">
        <dl
          data-slot="meta-list"
          data-layout={layout}
          className={cn(
            layout === "grid"
              ? cn(
                  "grid grid-cols-1",
                  compact
                    ? ["gap-x-4 gap-y-2.5", GRID_COLS_COMPACT[columns]]
                    : ["gap-x-6 gap-y-4", GRID_COLS[columns]],
                )
              : "flex flex-col",
            className,
          )}
          {...props}
        />
      </div>
    </LayoutContext.Provider>
  );
}

type MetaGroupProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode;
  count?: number;
  action?: React.ReactNode;
};

function MetaGroup({
  title,
  count,
  action,
  className,
  children,
  ...props
}: MetaGroupProps) {
  const labelId = React.useId();
  return (
    // A <fieldset> is not valid inside a <dl>.
    <div
      data-slot="meta-group"
      role="group"
      aria-labelledby={labelId}
      className={cn("flex flex-col pt-3 first:pt-0", className)}
      {...props}
    >
      <div className="mb-1 flex items-center gap-2 px-2">
        <span
          id={labelId}
          className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase"
        >
          {title}
        </span>
        {count !== undefined ? (
          <span className="font-mono text-[11px] text-muted-foreground/70 tabular-nums">
            {count}
          </span>
        ) : null}
        <span aria-hidden className="h-px flex-1 bg-edge" />
        {action}
      </div>
      {children}
    </div>
  );
}

type MetaItemProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** Monospace value (ids, hashes, seeds). */
  mono?: boolean;
  /** Copy this string; pass `true` to copy a string child. */
  copy?: string | true;
  /** Shows a pencil in the hover tray. */
  onEdit?: () => void;
  /** Shown when the value is blank. */
  placeholder?: React.ReactNode;
  /** Let long values (URLs, notes) wrap instead of clipping on one line. */
  wrap?: boolean;
  /** Render nothing when the value is blank (instead of the placeholder). */
  hideWhenEmpty?: boolean;
  /** Opt the value out of browser translation (ids, names, URLs). */
  translate?: "yes" | "no";
  children?: React.ReactNode;
};

function MetaItem({
  label,
  icon,
  mono,
  copy,
  onEdit,
  placeholder = "Not set",
  wrap,
  hideWhenEmpty,
  translate,
  className,
  children,
  ...props
}: MetaItemProps) {
  const layout = React.useContext(LayoutContext);
  const blank = isBlank(children);
  if (blank && hideWhenEmpty) return null;
  const copyValue = copy === true ? String(children ?? "") : copy;
  const labelText = typeof label === "string" ? label : "value";

  const tray =
    !blank && (copyValue || onEdit) ? (
      <span
        data-slot="meta-tray"
        className="flex shrink-0 items-center opacity-0 transition-opacity group-focus-within/meta:opacity-100 group-hover/meta:opacity-100 group-has-[[aria-expanded=true]]/meta:opacity-100 motion-reduce:transition-none"
      >
        {copyValue ? (
          <CopyButton value={copyValue} label={`Copy ${labelText}`} />
        ) : null}
        {onEdit ? (
          <button
            type="button"
            aria-label={`Edit ${labelText}`}
            onClick={onEdit}
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <PencilIcon className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </span>
    ) : null;

  const value = blank ? (
    <span
      role="img"
      aria-label="Not set"
      className="text-muted-foreground/70 italic"
    >
      {placeholder}
    </span>
  ) : (
    <span
      translate={translate}
      className={cn(
        "min-w-0",
        wrap ? "[overflow-wrap:anywhere] break-words" : "truncate",
        mono && "font-mono text-[13px]",
      )}
    >
      {children}
    </span>
  );

  if (layout === "grid") {
    return (
      <div
        data-slot="meta-item"
        data-blank={blank ? "true" : undefined}
        className={cn("group/meta flex min-w-0 flex-col gap-0.5", className)}
        {...props}
      >
        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5">
          {icon}
          {label}
        </dt>
        <dd
          className={cn(
            "m-0 flex min-w-0 gap-1 text-sm",
            wrap ? "items-start" : "items-center",
          )}
        >
          {value}
          {tray}
        </dd>
      </div>
    );
  }

  return (
    <div
      data-slot="meta-item"
      data-blank={blank ? "true" : undefined}
      className={cn(
        "group/meta grid min-h-8 grid-cols-[minmax(6rem,9rem)_1fr] items-center gap-3 rounded-md px-2 transition-colors hover:bg-accent/50 @max-sm/ml:grid-cols-1 @max-sm/ml:gap-0 @max-sm/ml:py-1",
        className,
      )}
      {...props}
    >
      <dt className="flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        <span className="truncate">{label}</span>
      </dt>
      <dd
        className={cn(
          "m-0 flex min-w-0 justify-between gap-1 text-sm",
          wrap ? "items-start" : "items-center",
        )}
      >
        {value}
        {tray}
      </dd>
    </div>
  );
}

export { MetaGroup, MetaItem, MetaList };
export type { MetaGroupProps, MetaItemProps, MetaListProps };
