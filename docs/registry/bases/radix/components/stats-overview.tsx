"use client";

import { BarChart3Icon } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useId } from "react";

import {
  StatStrip,
  StatTile,
  type StatTileProps,
  type StripColumns,
} from "@/registry/bases/radix/components/stat-tile";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type StatsOverviewItem = StatTileProps & { id: string };

export type StatsOverviewProps = {
  stats: readonly StatsOverviewItem[];
  title?: string;
  description?: string;
  /** Nothing to show yet: skeleton tiles (keeps real labels when `stats` is known). */
  loading?: boolean;
  /** Range changed or periodic refresh: tiles dim, range stays operable. */
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  range?: {
    /** Accessible name of the select. */
    label?: string;
    value: string;
    options: readonly { value: string; label: string }[];
    onChange: (value: string) => void;
  };
  /** Right side of the header, e.g. an export button. */
  actions?: ReactNode;
  /** Placeholder tiles when loading without `stats`. */
  skeletonCount?: number;
  /** Tiles per row when wide (default 4); two when narrow. Only for `variant="strip"`. */
  columns?: StripColumns;
  /** `strip` (default) joins the StatTiles; `inline` shows one muted line of counts. */
  variant?: "strip" | "inline";
  className?: string;
};

export function StatsOverview({
  stats,
  title,
  description,
  loading,
  fetching,
  error,
  onRetry,
  range,
  actions,
  skeletonCount = 4,
  columns,
  variant = "strip",
  className,
}: StatsOverviewProps) {
  const rangeId = useId();
  const placeholders = stats.length
    ? stats.map((s) => ({ id: s.id, label: s.label }))
    : Array.from({ length: skeletonCount }, (_, i) => ({
        id: `sk-${i}`,
        label: <Skeleton className="h-3.5 w-24" />,
      }));
  const rangeLabel = range?.options.find((o) => o.value === range.value)?.label;

  const skeleton = (
    <StatStrip columns={columns}>
      {placeholders.map((p) => (
        <StatTile key={p.id} variant="strip" label={p.label} value="" loading />
      ))}
    </StatStrip>
  );

  return (
    <div
      data-slot="stats-overview"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {title || range || actions ? (
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            {title ? <h3 className="text-sm font-semibold">{title}</h3> : null}
            {description ? (
              <p className="text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {range ? (
              <>
                <Label htmlFor={rangeId} className="sr-only">
                  {range.label ?? "Time range"}
                </Label>
                <Select
                  value={range.value}
                  onValueChange={range.onChange}
                  disabled={loading}
                >
                  <SelectTrigger id={rangeId} size="sm" className="min-w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {range.options.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </>
            ) : null}
            {actions}
          </div>
        </div>
      ) : null}
      <output className="sr-only">
        {rangeLabel && !loading ? `Showing ${rangeLabel}` : ""}
      </output>
      <ViewState
        label="statistics"
        count={loading ? 0 : stats.length}
        loading={loading}
        fetching={fetching}
        error={error}
        onRetry={onRetry}
        errorTitle="Could not load statistics"
        staleTitle="Showing last known values"
        skeleton={variant === "inline" ? <InlineSkeleton /> : skeleton}
        emptyState={{
          size: "sm",
          icon: BarChart3Icon,
          title: "No data for this range",
          description:
            "Pick a longer range or check back once activity comes in.",
        }}
      >
        {variant === "inline" ? (
          <InlineStats stats={stats} />
        ) : (
          <StatStrip columns={columns}>
            {stats.map(({ id, ...tile }) => (
              <StatTile key={id} variant="strip" {...tile} />
            ))}
          </StatStrip>
        )}
      </ViewState>
    </div>
  );
}

function InlineSkeleton() {
  return <Skeleton className="h-4 w-72 max-w-full" />;
}

function InlineStats({ stats }: { stats: readonly StatsOverviewItem[] }) {
  return (
    <ul
      data-slot="stats-inline"
      className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"
    >
      {stats.map((s) => {
        const body = (
          <>
            <span className="font-medium text-foreground tabular-nums">
              {s.value}
              {s.unit ? ` ${s.unit}` : ""}
            </span>{" "}
            {s.label}
          </>
        );
        return (
          <li key={s.id} className="min-w-0">
            {s.href ? (
              <Link
                href={s.href}
                className="underline-offset-2 hover:text-foreground hover:underline"
              >
                {body}
              </Link>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}
