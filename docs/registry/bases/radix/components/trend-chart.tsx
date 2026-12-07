"use client";

import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

import {
  smoothPath,
  spreadLabels,
  xLabelIndices,
  type XY,
  yScale,
} from "@/registry/bases/radix/components/trend-chart-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

const TEXT: Record<StatusTone, string> = {
  neutral: "text-muted-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
};
const FILL: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
};

export type TrendSeries = {
  key: string;
  label: string;
  tone: StatusTone;
  /** Soft fill under the line. */
  area?: boolean;
  /** Shown beside the label in the legend, e.g. the range's total. */
  total?: ReactNode;
};

export type TrendPoint = {
  /** Full label, read by screen readers and shown in the tooltip: "Thu 5 Nov". */
  label: string;
  /** Axis text: "5 Nov". */
  short: string;
  /** A missing or null value is a point with no value: the line joins its neighbours. */
  values: Readonly<Record<string, number | null | undefined>>;
};

export type TrendReference = { value: number; label: string; tone: StatusTone };

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

const MIN_GUTTER = 44;
const LABEL_GAP = 8;
const TOP = 8;

const defaultFormat = (n: number) => n.toLocaleString("en-US");

export function TrendChart({
  caption,
  series,
  points,
  xLabel = "Date",
  height = 200,
  format = defaultFormat,
  whole = true,
  references = [],
  maxLabels,
  legend = true,
  className,
}: {
  /** What the chart shows; the table's caption. */
  caption: string;
  series: readonly TrendSeries[];
  points: readonly TrendPoint[];
  /** Header of the first column in the screen reader table. */
  xLabel?: string;
  /** Plot height in px. */
  height?: number;
  /** Value text on the axis and in the tooltip. */
  format?: (value: number) => string;
  /** Counts (default) step by whole numbers; rates pass false. */
  whole?: boolean;
  /** Dashed lines at levels that matter; the axis always reaches them. */
  references?: readonly TrendReference[];
  /** Most axis labels to show; by width when left out. */
  maxLabels?: number;
  legend?: boolean;
  className?: string;
}) {
  const gradient = `trend-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [box, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const labels = useRef<HTMLDivElement | null>(null);
  const [gutter, setGutter] = useState(MIN_GUTTER);
  useIsoLayoutEffect(() => {
    const el = labels.current;
    if (!el) return;
    let widest = 0;
    for (const child of el.children)
      widest = Math.max(widest, (child as HTMLElement).offsetWidth);
    const next = Math.max(MIN_GUTTER, Math.ceil(widest) + LABEL_GAP);
    setGutter((prev) => (prev === next ? prev : next));
  });

  const values = points.flatMap((p) => series.map((s) => p.values[s.key]));
  const scale = yScale([...values, ...references.map((r) => r.value)], {
    whole,
  });
  const plotW = Math.max(0, width - gutter);
  const n = points.length;
  const pad = n > 1 ? 6 : 0;
  const xAt = (i: number) =>
    n <= 1 ? plotW / 2 : pad + (i * (plotW - 2 * pad)) / (n - 1);
  const yAt = (v: number) =>
    TOP + (1 - Math.min(v, scale.max) / scale.max) * (height - TOP);

  const lines = series.map((s) => {
    const pts: (XY & { i: number })[] = [];
    points.forEach((p, i) => {
      const v = p.values[s.key];
      if (typeof v === "number" && Number.isFinite(v))
        pts.push({ x: xAt(i), y: yAt(v), i });
    });
    const line = smoothPath(pts);
    const first = pts[0];
    const last = pts[pts.length - 1];
    const area =
      s.area && first && last && pts.length > 1
        ? `${line} L${last.x} ${height} L${first.x} ${height} Z`
        : "";
    return { s, pts, line, area };
  });

  const labelled = new Set(
    xLabelIndices(n, maxLabels ?? Math.max(2, Math.floor(plotW / 96))),
  );
  // Reference labels never overlap; a value mark that would sit on one gives way.
  const refYs = spreadLabels(
    references.map((r) => yAt(r.value)),
    12,
  );
  const ticks = scale.ticks.filter((t) =>
    refYs.every((y) => Math.abs(y - yAt(t)) > 11),
  );

  const pick = (clientX: number, el: HTMLElement) => {
    if (n === 0) return;
    const x = clientX - el.getBoundingClientRect().left;
    const step = n > 1 ? (plotW - 2 * pad) / (n - 1) : plotW;
    setActive(
      Math.min(n - 1, Math.max(0, Math.round((x - pad) / (step || 1)))),
    );
  };

  const at = active === null ? null : points[active];
  const ax = active === null ? 0 : xAt(active);

  return (
    <figure
      data-slot="trend-chart"
      className={cn("grid min-w-0 gap-2", className)}
    >
      <div aria-hidden className="grid min-w-0 gap-1.5">
        <div ref={box} className="relative min-w-0" style={{ height }}>
          {width > 0 ? (
            // Decorative: the table below carries the numbers.
            <svg
              width={plotW}
              height={height}
              className="absolute inset-y-0 left-0 overflow-visible"
            >
              <defs>
                {series.map((s) => (
                  <linearGradient
                    key={s.key}
                    id={`${gradient}-${s.key}`}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                    className={TEXT[s.tone]}
                  >
                    <stop
                      offset="0"
                      stopColor="currentColor"
                      stopOpacity="0.18"
                    />
                    <stop
                      offset="1"
                      stopColor="currentColor"
                      stopOpacity="0.01"
                    />
                  </linearGradient>
                ))}
              </defs>
              {scale.ticks.map((t) => (
                <line
                  key={t}
                  x1={0}
                  x2={plotW}
                  y1={yAt(t)}
                  y2={yAt(t)}
                  className={t === 0 ? "stroke-edge" : "stroke-edge/60"}
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
              ))}
              {references.map((r) => (
                <line
                  key={r.label}
                  x1={0}
                  x2={plotW}
                  y1={yAt(r.value)}
                  y2={yAt(r.value)}
                  className={cn(TEXT[r.tone], "opacity-70")}
                  stroke="currentColor"
                  strokeDasharray="3 4"
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
              ))}
              {at ? (
                <line
                  x1={ax}
                  x2={ax}
                  y1={TOP}
                  y2={height}
                  className="stroke-muted-foreground/40"
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
              ) : null}
              {lines.map(({ s, area }) =>
                area ? (
                  <path
                    key={`a-${s.key}`}
                    d={area}
                    className={TEXT[s.tone]}
                    fill={`url(#${gradient}-${s.key})`}
                  />
                ) : null,
              )}
              {lines.map(({ s, pts, line }) =>
                pts.length > 1 ? (
                  <path
                    key={`l-${s.key}`}
                    d={line}
                    className={TEXT[s.tone]}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  pts.map((p) => (
                    <circle
                      key={`d-${s.key}-${p.i}`}
                      cx={p.x}
                      cy={p.y}
                      r={3}
                      className={TEXT[s.tone]}
                      fill="currentColor"
                    />
                  ))
                ),
              )}
              {at
                ? lines.map(({ s, pts }) => {
                    const p = pts.find((q) => q.i === active);
                    return p ? (
                      <circle
                        key={`h-${s.key}`}
                        cx={p.x}
                        cy={p.y}
                        r={3.5}
                        className={cn(TEXT[s.tone], "stroke-card")}
                        fill="currentColor"
                        strokeWidth={2}
                      />
                    ) : null;
                  })
                : null}
            </svg>
          ) : null}
          <div ref={labels} className="contents">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-0 -translate-y-1/2 text-[11px] leading-none whitespace-nowrap text-muted-foreground tabular-nums"
                style={{ top: yAt(t) }}
              >
                {format(t)}
              </span>
            ))}
            {references.map((r, i) => (
              <span
                key={r.label}
                className={cn(
                  "absolute right-0 -translate-y-1/2 text-[11px] leading-none font-medium whitespace-nowrap tabular-nums",
                  TEXT[r.tone],
                )}
                style={{ top: refYs[i] }}
              >
                {r.label}
              </span>
            ))}
          </div>
          <div
            className="absolute inset-y-0 left-0 touch-pan-y"
            style={{ width: plotW }}
            onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
            onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
            onPointerLeave={() => setActive(null)}
          />
          {at ? (
            <div
              data-slot="trend-tooltip"
              className="pointer-events-none absolute top-1 z-10 grid min-w-36 gap-1.5 rounded-md border border-edge bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-[var(--depth-lg)]"
              style={
                ax > plotW / 2 ? { right: width - ax + 10 } : { left: ax + 10 }
              }
            >
              <span className="font-medium">{at.label}</span>
              {series.map((s) => {
                const v = at.values[s.key];
                return (
                  <span key={s.key} className="flex items-center gap-2">
                    <span className={cn("size-2 rounded-full", FILL[s.tone])} />
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="ml-auto pl-3 font-medium tabular-nums">
                      {typeof v === "number" ? format(v) : "—"}
                    </span>
                  </span>
                );
              })}
            </div>
          ) : null}
        </div>
        <div
          className="relative h-3.5 text-[11px] leading-none text-muted-foreground"
          style={{ width: plotW }}
        >
          {width > 0
            ? points.map((p, i) =>
                labelled.has(i) ? (
                  <span
                    key={p.label}
                    className={cn(
                      "absolute top-0 whitespace-nowrap",
                      n > 1 && i === 0
                        ? ""
                        : n > 1 && i === n - 1
                          ? "-translate-x-full"
                          : "-translate-x-1/2",
                    )}
                    style={{ left: xAt(i) }}
                  >
                    {p.short}
                  </span>
                ) : null,
              )
            : null}
        </div>
      </div>
      {legend ? (
        <div
          aria-hidden
          className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground"
        >
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className={cn("h-0.5 w-3 rounded-full", FILL[s.tone])} />
              {s.label}
              {s.total !== undefined ? (
                <span className="font-medium text-foreground tabular-nums">
                  {s.total}
                </span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{xLabel}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <th scope="row">{p.label}</th>
              {series.map((s) => {
                const v = p.values[s.key];
                return (
                  <td key={s.key}>{typeof v === "number" ? format(v) : "—"}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
