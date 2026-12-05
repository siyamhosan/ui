import {
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  MinusIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import {
  SegmentBar,
  type Tone,
} from "@/registry/bases/radix/components/segment-bar";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

// Type-level guard: the legacy "danger" tone must not come back.
const _noDangerTone: "danger" extends Tone ? never : true = true;
void _noDangerTone;

type Delta = {
  /** Display text, e.g. "12%" or "3 since 09:00". */
  label: string;
  direction: "up" | "down" | "flat";
  /** Whether this direction is good news. Default: up good, down bad. */
  good?: boolean;
};

type Segment = { label: string; value: number; tone: Tone };

const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-muted-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
};

function DeltaText({ delta }: { delta: Delta }) {
  const good = delta.good ?? delta.direction !== "down";
  const Glyph =
    delta.direction === "up"
      ? ArrowUpIcon
      : delta.direction === "down"
        ? ArrowDownIcon
        : MinusIcon;
  return (
    <span
      data-slot="stat-delta"
      data-direction={delta.direction}
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
        delta.direction === "flat"
          ? "text-muted-foreground"
          : good
            ? "text-success"
            : "text-destructive",
      )}
    >
      <Glyph aria-hidden className="size-3" />
      <span className="sr-only">
        {delta.direction === "up"
          ? "Up "
          : delta.direction === "down"
            ? "Down "
            : "Unchanged "}
      </span>
      {delta.label}
    </span>
  );
}

function Sparkline({
  points,
  tone,
}: {
  points: readonly number[];
  tone: Tone;
}) {
  const id = React.useId();
  if (points.length < 2) return null;
  const w = 100;
  const h = 28;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const xy = points.map((p, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - 3 - ((p - min) / span) * (h - 6);
    return [x, y] as const;
  });
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const last = xy[xy.length - 1];
  return (
    <svg
      data-slot="stat-spark"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={cn("h-7 w-full overflow-visible", TONE_TEXT[tone])}
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.12" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
      {last ? (
        <circle cx={last[0]} cy={last[1]} r="0" fill="currentColor" />
      ) : null}
    </svg>
  );
}

type StatTileProps = {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Small suffix after the numeral, e.g. "teams", "%", "ms". */
  unit?: string;
  /** Second figure after the numeral, e.g. a rate. Muted unless a tone says it needs attention. */
  secondary?: { label: React.ReactNode; tone?: Tone };
  /** Smaller numeral for a row of five or more readouts. */
  compact?: boolean;
  hint?: React.ReactNode;
  delta?: Delta;
  /** Trend sparkline points. */
  spark?: readonly number[];
  /** Composition bar (replaces the sparkline). */
  segments?: readonly Segment[];
  /** Colors the trend sparkline, the icon tile and (with `tinted`) the surface. */
  tone?: Tone;
  /** Small icon beside the label on a tile tinted with the tone. */
  icon?: React.ComponentType<{ className?: string }>;
  /** Tint the whole tile with the tone, for a readout that needs attention. */
  tinted?: boolean;
  /** Shows "Stale" caption + dimmed numeral, with this relative-time text. */
  stale?: string;
  loading?: boolean;
  /** Drill-through. */
  href?: string;
  onClick?: () => void;
  /** Highlighted as the current filter. */
  active?: boolean;
  /** Tinted surface to pull one readout (e.g. the headline count) out of its row. */
  emphasis?: boolean;
  /** strip: borderless cell for StatStrip. */
  variant?: "tile" | "strip";
  className?: string;
};

function StatTile({
  label,
  value,
  unit,
  secondary,
  compact,
  hint,
  delta,
  spark,
  segments,
  tone = "neutral",
  icon: Icon,
  tinted,
  stale,
  loading,
  href,
  onClick,
  active,
  emphasis,
  variant = "tile",
  className,
}: StatTileProps) {
  const interactive = Boolean(href || onClick);
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-muted-foreground">
          {Icon ? (
            <span
              aria-hidden
              data-slot="stat-icon"
              className="grid size-7 shrink-0 place-items-center rounded-md bg-[color-mix(in_oklab,var(--tone)_16%,var(--surface))] text-[color:color-mix(in_oklab,var(--tone)_80%,var(--foreground))]"
            >
              <Icon className="size-4" />
            </span>
          ) : null}
          <span className="truncate">{label}</span>
        </span>
        {interactive ? (
          <ArrowUpRightIcon
            aria-hidden
            className="size-3.5 -translate-x-1 translate-y-1 text-muted-foreground opacity-0 transition-[opacity,transform] group-hover/stat:translate-x-0 group-hover/stat:translate-y-0 group-hover/stat:opacity-100 group-focus-visible/stat:translate-x-0 group-focus-visible/stat:translate-y-0 group-focus-visible/stat:opacity-100 motion-reduce:transition-none"
          />
        ) : null}
      </span>
      {loading ? (
        <output aria-busy="true" className="flex flex-col gap-2">
          <span className="sr-only">Loading</span>
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-28" />
        </output>
      ) : (
        <>
          <span className="flex items-baseline gap-2">
            <span
              data-slot="stat-value"
              className={cn(
                "leading-none tracking-tight tabular-nums",
                compact ? "text-2xl font-semibold" : "text-[2rem] font-bold",
                stale && "text-muted-foreground",
              )}
            >
              {value}
            </span>
            {unit ? (
              <span className="text-[13px] text-muted-foreground">{unit}</span>
            ) : null}
            {secondary ? (
              <span
                data-slot="stat-secondary"
                className={cn(
                  "text-[13px] font-medium tabular-nums",
                  TONE_TEXT[secondary.tone ?? "neutral"],
                )}
              >
                {secondary.label}
              </span>
            ) : null}
            {delta ? (
              <span className="ml-auto">
                <DeltaText delta={delta} />
              </span>
            ) : null}
          </span>
          {segments ? (
            <SegmentBar segments={segments} />
          ) : spark ? (
            <Sparkline points={spark} tone={tone} />
          ) : null}
          {hint || stale ? (
            <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
              {hint ? <span className="truncate">{hint}</span> : null}
              {stale ? (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-warning">
                  <span
                    aria-hidden
                    className="size-1 rounded-full bg-warning"
                  />
                  Stale {stale}
                </span>
              ) : null}
            </span>
          ) : null}
        </>
      )}
    </>
  );

  const cls = cn(
    "group/stat relative flex min-w-0 flex-col gap-3 p-4 text-left transition-[background-color,box-shadow,transform] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:transition-none",
    TONE_VAR[tone],
    variant === "tile" &&
      "rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
    tinted &&
      "border-[color-mix(in_oklab,var(--tone)_38%,var(--edge))] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--tone)_10%,var(--surface)),var(--surface)_72%)]",
    interactive && "cursor-pointer hover:bg-accent/40",
    interactive &&
      variant === "tile" &&
      "hover:-translate-y-0.5 hover:shadow-[var(--depth-md)] motion-reduce:hover:translate-y-0",
    emphasis && !active && "bg-accent/40",
    active && "bg-accent/60 shadow-[inset_0_-2px_0_0_var(--foreground)]",
    className,
  );
  const attrs = {
    "data-slot": "stat-tile",
    "data-tone": tone,
    "data-tinted": tinted ? "true" : undefined,
    "data-active": active ? "true" : undefined,
    "data-emphasis": emphasis ? "true" : undefined,
    "data-stale": stale ? "true" : undefined,
    "data-loading": loading ? "true" : undefined,
  } as const;

  if (href)
    return (
      <Link
        href={href}
        className={cls}
        aria-current={active ? "true" : undefined}
        {...attrs}
      >
        {body}
      </Link>
    );
  if (onClick)
    return (
      <button
        type="button"
        onClick={onClick}
        className={cls}
        aria-pressed={active === undefined ? undefined : active}
        {...attrs}
      >
        {body}
      </button>
    );
  return (
    <div className={cls} {...attrs}>
      {body}
    </div>
  );
}

type StripColumns = 3 | 4 | 5 | 6;

// Literal class strings, since Tailwind must see them whole.
const STRIP_COLUMNS: Record<StripColumns, string> = {
  3: "@3xl/strip:grid-cols-3 @max-3xl/strip:[&>*:last-child:nth-child(odd)]:col-span-2 @max-3xl/strip:[&>*:nth-child(n+3)]:border-t @max-3xl/strip:[&>*:nth-child(even)]:border-l @3xl/strip:[&>*:not(:nth-child(3n+1))]:border-l @3xl/strip:[&>*:nth-child(n+4)]:border-t",
  4: "@3xl/strip:grid-cols-4 @max-3xl/strip:[&>*:nth-child(n+3)]:border-t @max-3xl/strip:[&>*:nth-child(even)]:border-l @3xl/strip:[&>*:not(:first-child)]:border-l",
  5: "@5xl/strip:grid-cols-5 @max-5xl/strip:[&>*:last-child:nth-child(odd)]:col-span-2 @max-5xl/strip:[&>*:nth-child(n+3)]:border-t @max-5xl/strip:[&>*:nth-child(even)]:border-l @5xl/strip:[&>*:not(:nth-child(5n+1))]:border-l @5xl/strip:[&>*:nth-child(n+6)]:border-t",
  6: "@5xl/strip:grid-cols-6 @max-5xl/strip:[&>*:nth-child(n+3)]:border-t @max-5xl/strip:[&>*:nth-child(even)]:border-l @5xl/strip:[&>*:not(:nth-child(6n+1))]:border-l @5xl/strip:[&>*:nth-child(n+7)]:border-t",
};

function StatStrip({
  columns = 4,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** Columns when wide (default 4); two when narrow. */
  columns?: StripColumns;
}) {
  // The container is a wrapper: an element cannot query its own container.
  return (
    <div className="@container/strip w-full min-w-0">
      <div
        data-slot="stat-strip"
        data-columns={columns}
        className={cn(
          "grid grid-cols-2 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)] [&>*]:border-edge",
          STRIP_COLUMNS[columns],
          className,
        )}
        {...props}
      />
    </div>
  );
}

export { Sparkline, StatStrip, StatTile };
export type { Delta, Segment, StatTileProps, StripColumns };
