"use client";

import type * as React from "react";

import {
  CheckCircle2Icon,
  CircleDashedIcon,
  CircleDotIcon,
  ClockIcon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";

import {
  StatusDot,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const ROW_LIST_GRID =
  "supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-[auto_minmax(0,1fr)_fit-content(12rem)_fit-content(8rem)_auto]";
const SUBGRID_ROW =
  "supports-[grid-template-columns:subgrid]:col-span-full supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-subgrid supports-[grid-template-columns:subgrid]:gap-x-0";
const SUBGRID_MAIN =
  "supports-[grid-template-columns:subgrid]:col-start-2 supports-[grid-template-columns:subgrid]:col-span-3 supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-subgrid supports-[grid-template-columns:subgrid]:gap-x-0";

type RowListProps = React.ComponentProps<"ul">;

function RowList({ className, onKeyDown, ...props }: RowListProps) {
  const handle = (e: React.KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const mains = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(
        "[data-row-main]:not(:disabled)",
      ),
    );
    if (!mains.length) return;
    const cur = mains.indexOf(document.activeElement as HTMLElement);
    let next = cur;
    if (e.key === "ArrowDown") next = Math.min(mains.length - 1, cur + 1);
    if (e.key === "ArrowUp") next = Math.max(0, cur < 0 ? 0 : cur - 1);
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = mains.length - 1;
    e.preventDefault();
    mains[next]?.focus();
  };
  return (
    <ul
      data-slot="row-list"
      onKeyDown={handle}
      className={cn(
        "@container/row flex flex-col overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)] [&>li+li]:border-t [&>li+li]:border-edge",
        ROW_LIST_GRID,
        className,
      )}
      {...props}
    />
  );
}

const STATUS_ICON = {
  success: CheckCircle2Icon,
  warning: ClockIcon,
  error: XCircleIcon,
  info: CircleDotIcon,
  neutral: CircleDashedIcon,
} as const;

const STATUS_COL = "min-w-[7.5rem]";
const META_COL = "min-w-[4.5rem]";

type RowStatusProps = {
  tone?: StatusTone;
  label: React.ReactNode;
  /** Override the default per-tone glyph. */
  icon?: React.ComponentType<{ className?: string }>;
  /** In-flight state: swaps the glyph for a pulsing dot. */
  live?: boolean;
  className?: string;
};

function RowStatus({
  tone = "neutral",
  label,
  icon,
  live,
  className,
}: RowStatusProps) {
  const Icon = icon ?? STATUS_ICON[tone];
  const loud = tone === "warning" || tone === "error";
  return (
    <span
      data-slot="row-status"
      data-tone={tone}
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground",
        TONE_VAR[tone],
        loud &&
          "rounded-md border border-[color:color-mix(in_oklab,var(--tone)_22%,transparent)] bg-[var(--tone-soft)] px-1.5 py-0.5",
        className,
      )}
    >
      {live ? (
        <StatusDot tone={tone} pulse />
      ) : (
        <Icon
          aria-hidden
          className="size-3.5 shrink-0 text-[color:var(--tone)]"
        />
      )}
      <span className="truncate">{label}</span>
    </span>
  );
}

function RowGroupHeader({
  tone = "neutral",
  label,
  count,
  icon = true,
  className,
}: {
  tone?: StatusTone;
  label: React.ReactNode;
  count?: number;
  /** false drops the tone glyph, for neutral bands such as days in a log. */
  icon?: boolean;
  className?: string;
}) {
  const Icon = STATUS_ICON[tone];
  return (
    <li
      data-slot="row-group-header"
      className={cn(
        "flex h-[1.875rem] items-center gap-2 bg-muted/40 px-3 text-[11px] font-semibold",
        "supports-[grid-template-columns:subgrid]:col-span-full",
        TONE_VAR[tone],
        className,
      )}
    >
      {icon ? (
        <Icon aria-hidden className="size-3.5 text-[color:var(--tone)]" />
      ) : null}
      {label}
      {count == null ? null : (
        <span className="font-normal text-muted-foreground tabular-nums">
          {count}
        </span>
      )}
    </li>
  );
}

function RowListHeader({
  status = "Status",
  meta = "Updated",
  leadingInset = true,
  children,
  className,
}: {
  status?: React.ReactNode;
  meta?: React.ReactNode;
  /** Indent the first label to clear the checkbox + avatar. */
  leadingInset?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <li
      data-slot="row-list-header"
      className={cn(
        "flex h-7 items-center gap-3 bg-muted/30 px-3 text-[11px] font-medium tracking-wider text-muted-foreground uppercase",
        SUBGRID_ROW,
        className,
      )}
    >
      <span
        className={cn(
          "flex-1 truncate",
          "supports-[grid-template-columns:subgrid]:col-span-2 supports-[grid-template-columns:subgrid]:col-start-1",
          leadingInset && "pl-[3.25rem]",
        )}
      >
        {children ?? "Name"}
      </span>
      <span
        className={cn(
          STATUS_COL,
          "supports-[grid-template-columns:subgrid]:col-start-3 supports-[grid-template-columns:subgrid]:min-w-0 supports-[grid-template-columns:subgrid]:pl-3",
        )}
      >
        {status}
      </span>
      <span
        className={cn(
          META_COL,
          "supports-[grid-template-columns:subgrid]:col-start-4 supports-[grid-template-columns:subgrid]:min-w-0",
          "text-right",
        )}
      >
        {meta}
      </span>
    </li>
  );
}

function RowListEmpty({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <li
      data-slot="row-list-empty"
      className={cn(
        "flex flex-col items-center gap-1.5 px-6 py-12 text-center",
        "supports-[grid-template-columns:subgrid]:col-span-full",
        className,
      )}
    >
      {Icon ? (
        <Icon aria-hidden className="mb-1 size-5 text-muted-foreground" />
      ) : null}
      <p className="text-sm font-semibold">{title}</p>
      {description ? (
        <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </li>
  );
}

type ListRowProps = Omit<React.ComponentProps<"li">, "title" | "onSelect"> & {
  /** Leading entity: avatar, logo, icon. */
  leading?: React.ReactNode;
  /** Mono identifier shown before the title. */
  code?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Trailing chips (tags, counts). Hidden on narrow rows unless `chipsNarrow`. */
  chips?: React.ReactNode;
  /** Narrow-row placement of `chips`: hidden by default, `true` keeps them trailing, `"below"` moves them under the title. */
  chipsNarrow?: boolean | "below";
  /** State section: fixed-width column left of `meta`. Pass a RowStatus. */
  status?: React.ReactNode;
  /** Right-aligned metadata (time, score). */
  meta?: React.ReactNode;
  /** Tray of icon buttons. Replaces `meta` visually while shown (see `actionsVisible`). */
  actions?: React.ReactNode;
  /** `"hover"` (default) shows the tray on hover or focus; `"always"` keeps it visible, so touch users can reach it. */
  actionsVisible?: "hover" | "always";
  /** Activates the row (click / Enter). */
  onOpen?: () => void;
  /** Makes the main area a real link (middle-click, new tab) instead of a button. */
  href?: string;
  /** Current item in a master/detail view. */
  active?: boolean;
  /** Bulk-select state; providing onCheckedChange shows the checkbox. */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Click on the checkbox, before `onCheckedChange`, so a list can read Shift and Ctrl. */
  onCheckboxClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name of the checkbox; defaults to "Select <title>" for a text title. */
  selectLabel?: string;
  disabled?: boolean;
  density?: "compact" | "comfortable";
};

function ListRow({
  leading,
  code,
  title,
  subtitle,
  chips,
  chipsNarrow,
  status,
  meta,
  actions,
  actionsVisible = "hover",
  onOpen,
  href,
  active,
  checked,
  onCheckedChange,
  onCheckboxClick,
  selectLabel,
  disabled,
  density = "comfortable",
  className,
  ...props
}: ListRowProps) {
  const selectable = Boolean(onCheckedChange);
  const pad = density === "compact" ? "py-1.5" : "py-2.5";
  const content = (
    <>
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3",
          "supports-[grid-template-columns:subgrid]:col-start-1",
        )}
      >
        {leading ? (
          <span className="flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-4">
            {leading}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-baseline gap-2">
            {code ? (
              <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {code}
              </span>
            ) : null}
            <span className="truncate text-sm font-medium">{title}</span>
          </span>
          {subtitle ? (
            <span className="truncate text-xs text-muted-foreground">
              {subtitle}
            </span>
          ) : null}
          {chips && chipsNarrow === "below" ? (
            <span className="mt-1 flex flex-wrap items-center gap-1.5 @xl/row:hidden">
              {chips}
            </span>
          ) : null}
        </span>
        {chips ? (
          <span
            className={cn(
              "shrink-0 items-center gap-1.5 @xl/row:flex",
              chipsNarrow === true ? "flex" : "hidden",
            )}
          >
            {chips}
          </span>
        ) : null}
      </span>
      {status ? (
        <span
          data-slot="row-status-cell"
          className={cn(
            "flex shrink-0 items-center",
            STATUS_COL,
            "supports-[grid-template-columns:subgrid]:col-start-2 supports-[grid-template-columns:subgrid]:min-w-0 supports-[grid-template-columns:subgrid]:pl-3",
          )}
        >
          {status}
        </span>
      ) : null}
      {meta ? (
        <span
          data-slot="row-meta"
          className={cn(
            "shrink-0 text-right text-xs text-muted-foreground tabular-nums",
            META_COL,
            "supports-[grid-template-columns:subgrid]:col-start-3 supports-[grid-template-columns:subgrid]:min-w-0 supports-[grid-template-columns:subgrid]:pl-3",
            actions &&
              actionsVisible === "hover" &&
              "transition-opacity group-focus-within/row:opacity-0 group-hover/row:opacity-0 group-has-[[aria-expanded=true]]/row:opacity-0",
          )}
        >
          {meta}
        </span>
      ) : null}
    </>
  );

  return (
    <li
      data-slot="list-row"
      data-active={active ? "true" : undefined}
      data-checked={checked ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "group/row relative flex items-center gap-3 px-3 transition-colors",
        SUBGRID_ROW,
        !disabled && "hover:bg-accent/50",
        "data-[active=true]:bg-accent/60 data-[checked=true]:bg-primary/[0.07]",
        disabled && "opacity-50",
        actions && actionsVisible === "always" && "pr-2",
        className,
      )}
      {...props}
    >
      {selectable ? (
        <Checkbox
          aria-label={
            selectLabel ??
            (typeof title === "string" && title
              ? `Select ${title}`
              : "Select row")
          }
          checked={checked}
          disabled={disabled}
          onClick={onCheckboxClick}
          onCheckedChange={(v) => onCheckedChange?.(v === true)}
          className={cn(
            "transition-opacity",
            "supports-[grid-template-columns:subgrid]:col-start-1 supports-[grid-template-columns:subgrid]:mr-3",
            !checked &&
              "opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100 group-has-[[aria-expanded=true]]/row:opacity-100",
          )}
        />
      ) : null}
      {href && !disabled ? (
        <Link
          href={href}
          data-row-main
          aria-current={active ? "true" : undefined}
          onClick={onOpen}
          {...(/^(https?:)?\/\//i.test(href)
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
            SUBGRID_MAIN,
            pad,
          )}
        >
          {content}
        </Link>
      ) : onOpen ? (
        <button
          type="button"
          data-row-main
          disabled={disabled}
          aria-current={active ? "true" : undefined}
          onClick={onOpen}
          onKeyDown={(e) => {
            if (selectable && e.key === "x" && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              onCheckedChange?.(!checked);
            }
          }}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
            SUBGRID_MAIN,
            pad,
          )}
        >
          {content}
        </button>
      ) : (
        <div
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3",
            SUBGRID_MAIN,
            pad,
          )}
        >
          {content}
        </div>
      )}
      {actions ? (
        <span
          data-slot="row-actions"
          className={cn(
            "flex items-center gap-0.5 rounded-md",
            actionsVisible === "always"
              ? // The title yields exactly the tray's width.
                "relative shrink-0 pl-2 supports-[grid-template-columns:subgrid]:col-start-5"
              : "absolute inset-y-0 right-2 bg-surface opacity-0 transition-[opacity,background-color] group-focus-within/row:opacity-100 group-hover/row:bg-[color-mix(in_oklab,var(--surface),var(--accent)_50%)] group-hover/row:opacity-100 group-has-[[aria-expanded=true]]/row:bg-[color-mix(in_oklab,var(--surface),var(--accent)_50%)] group-has-[[aria-expanded=true]]/row:opacity-100 motion-reduce:transition-none",
          )}
        >
          {actions}
        </span>
      ) : null}
    </li>
  );
}

function ListRowSkeleton({ className }: { className?: string }) {
  return (
    <li
      data-slot="list-row-skeleton"
      aria-hidden
      className={cn(
        "flex items-center gap-3 px-3 py-2.5",
        SUBGRID_ROW,
        className,
      )}
    >
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3",
          "supports-[grid-template-columns:subgrid]:col-span-2 supports-[grid-template-columns:subgrid]:col-start-1",
        )}
      >
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <span className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </span>
      </span>
      <span
        className={cn(
          STATUS_COL,
          "supports-[grid-template-columns:subgrid]:col-start-3 supports-[grid-template-columns:subgrid]:min-w-0",
        )}
      >
        <Skeleton className="h-5 w-20 rounded-md" />
      </span>
      <span
        className={cn(
          "flex justify-end",
          META_COL,
          "supports-[grid-template-columns:subgrid]:col-start-4 supports-[grid-template-columns:subgrid]:min-w-0",
        )}
      >
        <Skeleton className="h-3 w-10" />
      </span>
    </li>
  );
}

function BulkBar({
  count,
  onClear,
  inline = false,
  children,
  className,
}: {
  count: number;
  onClear: () => void;
  inline?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <div
      data-slot="bulk-bar"
      role="toolbar"
      aria-label="Bulk actions"
      className={cn(
        "flex w-fit flex-wrap items-center justify-center gap-2 rounded-full border border-edge bg-popover px-3 py-1.5 text-sm shadow-[var(--depth-lg)]",
        inline
          ? "mx-auto"
          : "fixed bottom-6 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2",
        className,
      )}
    >
      <span className="font-mono text-xs tabular-nums" aria-live="polite">
        {count} selected
      </span>
      <button
        type="button"
        onClick={onClear}
        className="text-xs text-muted-foreground underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Clear
      </button>
      <span aria-hidden className="h-4 w-px bg-edge" />
      {children}
    </div>
  );
}

export {
  BulkBar,
  ListRow,
  ListRowSkeleton,
  RowGroupHeader,
  RowList,
  RowListEmpty,
  RowListHeader,
  RowStatus,
};
export type { ListRowProps, RowListProps, RowStatusProps };
