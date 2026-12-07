"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  activeAfterKey,
  arcs,
  ariaSummary,
  assignColors,
  type DonutDatum,
  type DonutSlice,
  droppedCount,
  normalizeSlices,
  shareText,
  tableRows,
} from "@/registry/bases/radix/components/donut-chart-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const SIZES = { sm: "size-28", md: "size-40", lg: "size-52" } as const;

const defaultFormat = (n: number) => n.toLocaleString("en-US");

type DonutChartProps = {
  data: readonly DonutDatum[];
  /** Denominator override, such as a quota. The remainder shows as "Unfilled". */
  total?: number;
  /** Centre caption when no slice is active. Default "Total". */
  centerLabel?: ReactNode;
  /** Centre figure when no slice is active. Default is the formatted sum. */
  centerValue?: ReactNode;
  formatValue?: (n: number) => string;
  formatPercent?: (share: number) => string;
  maxSlices?: number;
  /** Slices below this share (0 to 1) merge into "Other". */
  minShare?: number;
  otherLabel?: string;
  unfilledLabel?: string;
  size?: keyof typeof SIZES;
  /** Ring width as a share of the 100-unit viewBox. */
  thickness?: number;
  legend?: "right" | "bottom" | "none";
  /** Controlled highlighted slice. */
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  onSliceClick?: (datum: DonutDatum) => void;
  loading?: boolean;
  emptyState?: ReactNode;
  error?: ReactNode;
  /** Names the chart for screen readers, such as "Revenue by plan". */
  ariaLabel: string;
  /** A real table is always present for screen readers; "toggle" adds a visible switch. */
  showTable?: "sr-only" | "toggle" | "none";
  className?: string;
};

function DonutChart({
  data,
  total,
  centerLabel = "Total",
  centerValue,
  formatValue = defaultFormat,
  formatPercent = shareText,
  maxSlices,
  minShare,
  otherLabel,
  unfilledLabel,
  size = "md",
  thickness = 14,
  legend = "right",
  activeId: controlledActive,
  onActiveChange,
  onSliceClick,
  loading,
  emptyState,
  error,
  ariaLabel,
  showTable = "sr-only",
  className,
}: DonutChartProps) {
  const [innerActive, setInnerActive] = useState<string | null>(null);
  const [tableOpen, setTableOpen] = useState(false);
  const tableId = useId();
  const active =
    controlledActive !== undefined ? controlledActive : innerActive;
  const setActive = (id: string | null) => {
    if (controlledActive === undefined) setInnerActive(id);
    onActiveChange?.(id);
  };

  const slices = useMemo(
    () =>
      normalizeSlices(data, {
        maxSlices,
        minShare,
        otherLabel,
        total,
        unfilledLabel,
      }),
    [data, maxSlices, minShare, otherLabel, total, unfilledLabel],
  );
  const colors = useMemo(() => assignColors(slices), [slices]);
  const radius = 50 - thickness / 2;
  const ring = useMemo(
    () =>
      arcs(slices, { radius, gapDeg: 360 * (1.5 / (2 * Math.PI * radius)) }),
    [slices, radius],
  );

  const dropped = droppedCount(data);
  useEffect(() => {
    if (dropped > 0 && process.env.NODE_ENV !== "production")
      console.warn(`DonutChart dropped ${dropped} negative or invalid values.`);
  }, [dropped]);

  const sum = slices.reduce(
    (n, s) => (s.kind === "unfilled" ? n : n + s.value),
    0,
  );
  const totalText = formatValue(
    total !== undefined && total > sum ? total : sum,
  );
  const activeSlice = slices.find((s) => s.id === active);
  const empty = slices.length === 0;

  if (error)
    return (
      <div
        role="alert"
        data-slot="donut-chart"
        data-state="error"
        className={cn(
          "rounded-lg border border-destructive/40 bg-surface p-4 text-sm text-destructive",
          className,
        )}
      >
        {error}
      </div>
    );

  if (loading)
    return (
      <output
        aria-busy="true"
        data-slot="donut-chart"
        data-state="loading"
        className={cn(
          "flex flex-col items-center gap-5",
          legend === "right" && "sm:flex-row",
          className,
        )}
      >
        <span className="sr-only">Loading</span>
        <Skeleton className={cn("shrink-0 rounded-full", SIZES[size])} />
        {legend !== "none" ? (
          <span className="flex w-full min-w-40 flex-1 flex-col gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </span>
        ) : null}
      </output>
    );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    setActive(activeAfterKey(slices, active, e.key));
  };

  const clickable = (s: DonutSlice) =>
    onSliceClick && s.kind === "data"
      ? () => onSliceClick({ id: s.id, label: s.label, value: s.value })
      : undefined;

  const rows = tableRows(slices, formatValue, formatPercent);
  const tableVisible = showTable === "toggle" && tableOpen;

  return (
    <div
      data-slot="donut-chart"
      data-state={empty ? "empty" : "ready"}
      className={cn("flex flex-col gap-4", className)}
    >
      <div
        className={cn(
          "flex flex-col items-center gap-5",
          legend === "right" && "sm:flex-row sm:items-center",
        )}
      >
        <div
          role="group"
          aria-label={`${ariaLabel} slices`}
          tabIndex={empty ? -1 : 0}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          className={cn(
            "relative shrink-0 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            SIZES[size],
          )}
        >
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={ariaSummary(slices, totalText, ariaLabel)}
            className="size-full -rotate-90"
          >
            <title>{ariaSummary(slices, totalText, ariaLabel)}</title>
            {empty ? (
              <circle
                cx={50}
                cy={50}
                r={radius}
                fill="none"
                strokeWidth={thickness}
                className="stroke-muted"
              />
            ) : (
              slices.map((s, i) => {
                const a = ring[i];
                if (!a) return null;
                const single = slices.length === 1;
                const dimmed = active !== null && active !== s.id;
                return (
                  <circle
                    key={s.id}
                    data-slice={s.id}
                    cx={50}
                    cy={50}
                    r={radius}
                    fill="none"
                    stroke={colors.get(s.id)}
                    strokeWidth={thickness}
                    strokeDasharray={
                      single
                        ? undefined
                        : `${a.length} ${a.circumference - a.length}`
                    }
                    strokeDashoffset={single ? undefined : a.offset}
                    className={cn(
                      "transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none",
                      dimmed && "opacity-40",
                      onSliceClick && s.kind === "data" && "cursor-pointer",
                    )}
                    onPointerEnter={() => setActive(s.id)}
                    onPointerLeave={() => setActive(null)}
                    onClick={clickable(s)}
                  />
                );
              })
            )}
          </svg>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center p-[22%] text-center"
          >
            <div className="min-w-0">
              <div className="truncate text-lg leading-tight font-semibold tabular-nums">
                {empty
                  ? "No data"
                  : activeSlice
                    ? formatValue(activeSlice.value)
                    : (centerValue ?? totalText)}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {empty ? null : activeSlice ? activeSlice.label : centerLabel}
              </div>
            </div>
          </div>
        </div>

        {legend !== "none" && !empty ? (
          <ul
            aria-label={`${ariaLabel} legend`}
            className="m-0 flex w-full min-w-0 flex-1 list-none flex-col gap-1 p-0 sm:min-w-48"
          >
            {slices.map((s) => (
              <LegendRow
                key={s.id}
                slice={s}
                color={colors.get(s.id)}
                value={formatValue(s.value)}
                percent={formatPercent(s.share)}
                active={active === s.id}
                dimmed={active !== null && active !== s.id}
                onActive={setActive}
                onClick={clickable(s)}
                formatValue={formatValue}
              />
            ))}
          </ul>
        ) : null}
      </div>

      {empty && emptyState ? emptyState : null}

      {showTable === "toggle" ? (
        <button
          type="button"
          aria-expanded={tableOpen}
          aria-controls={tableId}
          onClick={() => setTableOpen((o) => !o)}
          className="self-start rounded-sm text-xs font-medium text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {tableOpen ? "Hide table" : "View as table"}
        </button>
      ) : null}
      {showTable !== "none" && !empty ? (
        <table
          id={tableId}
          className={cn(
            tableVisible ? "w-full text-sm tabular-nums" : "sr-only",
          )}
          hidden={showTable === "toggle" && !tableOpen ? true : undefined}
        >
          <caption className="sr-only">{ariaLabel}</caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="py-1 font-medium">
                Name
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                Value
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-edge">
                <th scope="row" className="py-1 text-left font-normal">
                  {r.label}
                </th>
                <td className="py-1 text-right">{r.value}</td>
                <td className="py-1 text-right">{r.share}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

function LegendRow({
  slice,
  color,
  value,
  percent,
  active,
  dimmed,
  onActive,
  onClick,
  formatValue,
}: {
  slice: DonutSlice;
  color: string | undefined;
  value: string;
  percent: string;
  active: boolean;
  dimmed: boolean;
  onActive: (id: string | null) => void;
  onClick?: () => void;
  formatValue: (n: number) => string;
}) {
  const cls = cn(
    "flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-[background-color,opacity] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none",
    active && "bg-accent/60",
    dimmed && "opacity-60",
    (onClick || slice.href) && "cursor-pointer hover:bg-accent/40",
  );
  const body = (
    <>
      <span
        aria-hidden
        className="size-2.5 shrink-0 rounded-sm"
        style={{ background: color }}
      />
      <span className="min-w-0 flex-1 truncate">{slice.label}</span>
      <span className="font-medium tabular-nums">{value}</span>
      <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
        {percent}
      </span>
    </>
  );
  const handlers = {
    onPointerEnter: () => onActive(slice.id),
    onPointerLeave: () => onActive(null),
    onFocus: () => onActive(slice.id),
    onBlur: () => onActive(null),
  };
  const row = slice.href ? (
    <a href={slice.href} className={cls} {...handlers}>
      {body}
    </a>
  ) : onClick ? (
    <button type="button" onClick={onClick} className={cls} {...handlers}>
      {body}
    </button>
  ) : (
    <div className={cls} {...handlers}>
      {body}
    </div>
  );
  const members = slice.members;
  return (
    <li data-slot="donut-legend-row" data-slice={slice.id}>
      {members ? (
        <Hint
          content={
            <span className="block">
              {members.map((m) => (
                <span key={m.id} className="block">
                  {m.label}: {formatValue(m.value)}
                </span>
              ))}
            </span>
          }
        >
          {row}
        </Hint>
      ) : (
        row
      )}
    </li>
  );
}

export { DonutChart };
export type { DonutChartProps };
