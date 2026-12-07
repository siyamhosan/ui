"use client";

import { ArrowDownIcon } from "lucide-react";
import { useId, useMemo } from "react";

import {
  AnimatedNumber,
  AnimatedPercent,
} from "@/registry/bases/radix/components/animated-number";
import {
  bandGradientStops,
  bandWidths,
  type FunnelStageInput,
  funnelStages,
  type FunnelUnits,
  HALO_EXTRA,
  haloWidths,
  RIBBON_LAYOUT,
  ribbonHeight,
  ribbonPath,
  stageAriaText,
} from "@/registry/bases/radix/components/funnel-chart-logic";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { useTweenedValues } from "@/registry/bases/radix/components/use-tweened-values";
import { cn } from "@/registry/bases/radix/lib/utils";

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_clamp(6rem,42%,20rem)] gap-x-4";

export function FunnelChart({
  stages,
  highlightKey,
  highlightLabel = "Most visits lost",
  ariaLabel,
  units = { one: "visit", many: "visits" },
  className,
}: {
  stages: readonly FunnelStageInput[];
  highlightKey?: string | null;
  /** Badge on the highlighted stage. */
  highlightLabel?: string;
  ariaLabel: string;
  units?: FunnelUnits;
  className?: string;
}) {
  const rows = useMemo(
    () => funnelStages(stages, highlightKey),
    [stages, highlightKey],
  );
  const target = useMemo(() => bandWidths(rows.map((r) => r.count)), [rows]);
  // The ribbon glides to new widths between updates (CSS can't transition `d` everywhere).
  const band = useTweenedValues(target);
  const paths = useMemo(
    () => ({
      band: ribbonPath(band),
      halos: HALO_EXTRA.map((extra) => ribbonPath(haloWidths(band, extra))),
    }),
    [band],
  );
  const height = ribbonHeight(rows.length);
  const { row: rowPx, gap: gapPx } = RIBBON_LAYOUT;
  const stops = useMemo(
    () => bandGradientStops(rows.map((r) => r.color)),
    [rows],
  );
  const gradientId = `funnel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const fill = stops ? `url(#${gradientId})` : undefined;

  return (
    <div data-slot="funnel-chart" className={cn("relative", className)}>
      <div
        aria-hidden
        className={cn(COLUMNS, "pointer-events-none absolute inset-x-0 top-0")}
      >
        {/* Decorative: each stage's sr-only sentence carries the numbers. */}
        <svg
          aria-hidden
          className="col-start-2 block w-full overflow-visible"
          style={{ height }}
          viewBox={`0 0 100 ${height}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          {stops ? (
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2={height}
              >
                {stops.map((stop, i) => (
                  <stop key={i} offset={stop.offset} stopColor={stop.color} />
                ))}
              </linearGradient>
            </defs>
          ) : null}
          <path
            d={paths.halos[1]}
            fill={fill}
            fillOpacity={stops ? 0.12 : undefined}
            className={cn(
              !stops && "fill-info/12",
              "forced-colors:fill-[Canvas]",
            )}
          />
          <path
            d={paths.halos[0]}
            fill={fill}
            fillOpacity={stops ? 0.25 : undefined}
            className={cn(
              !stops && "fill-info/25",
              "forced-colors:fill-[Canvas]",
            )}
          />
          <path
            d={paths.band}
            fill={fill}
            className={cn(
              !stops && "fill-info",
              "forced-colors:fill-[Highlight]",
            )}
          />
        </svg>
      </div>
      <ol aria-label={ariaLabel} className="relative grid">
        {rows.map((row) => (
          <li key={row.key} className="grid">
            <span className="sr-only">
              {stageAriaText(row, units, highlightLabel)}
            </span>
            {row.number > 1 ? (
              <span
                aria-hidden
                data-slot="funnel-drop"
                data-highlighted={row.highlighted ? "true" : undefined}
                className={cn(COLUMNS, "border-t border-edge")}
                style={{ height: gapPx }}
              >
                <span
                  className={cn(
                    "flex min-w-0 flex-wrap content-center items-center gap-x-2 gap-y-0.5 overflow-hidden pl-1.5 text-xs leading-4",
                    row.highlighted ? "text-warning" : "text-muted-foreground",
                  )}
                >
                  {row.dropped > 0 && row.droppedShare !== null ? (
                    <span className="flex items-center gap-2 whitespace-nowrap tabular-nums">
                      <ArrowDownIcon className="size-3 shrink-0" />
                      <span>
                        <AnimatedNumber value={row.dropped} cue={false} />{" "}
                        dropped ·{" "}
                        <AnimatedPercent share={row.droppedShare} cue={false} />
                      </span>
                    </span>
                  ) : (
                    <span>No drop</span>
                  )}
                  {row.highlighted ? (
                    <StatusBadge
                      tone="warning"
                      label={highlightLabel}
                      density="compact"
                    />
                  ) : null}
                </span>
              </span>
            ) : null}
            <span aria-hidden className={COLUMNS} style={{ height: rowPx }}>
              <span className="@container grid min-w-0 content-center gap-0.5">
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums",
                      row.highlighted
                        ? "bg-warning/15 text-warning"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {row.number}
                  </span>
                  <TruncatedText className="flex-1 font-medium">
                    {row.label}
                  </TruncatedText>
                </span>
                <span className="flex min-w-0 items-baseline gap-1.5 pl-8">
                  <AnimatedNumber
                    value={row.count}
                    className="text-lg leading-6 font-semibold"
                  />
                  <span className="truncate text-xs text-muted-foreground tabular-nums @max-[12rem]:hidden">
                    <AnimatedPercent share={row.share} cue={false} /> of first
                    stage
                  </span>
                </span>
              </span>
              <span className="flex items-center justify-center">
                <span
                  className={cn(
                    "rounded-full border bg-background px-2 py-0.5 text-xs font-medium tabular-nums",
                    // With stage colours the dot marks the stage; warning stays on the badge and drop text.
                    row.highlighted && !row.color
                      ? "border-warning text-warning"
                      : "border-edge text-foreground",
                  )}
                >
                  {row.color ? (
                    <span
                      aria-hidden
                      className="mr-1.5 inline-block size-1.5 rounded-full align-middle forced-colors:bg-[CanvasText]"
                      style={{ backgroundColor: row.color }}
                    />
                  ) : null}
                  <AnimatedPercent share={row.share} cue={false} />
                </span>
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
