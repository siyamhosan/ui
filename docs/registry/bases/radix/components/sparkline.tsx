import { useId } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import {
  sparkGeometry,
  sparkSummary,
} from "@/registry/bases/radix/components/sparkline-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

const TONE = {
  neutral: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
  info: "text-info",
} as const;

// Fixed size so a row never shifts as data arrives.
export function Sparkline({
  values,
  tone = "neutral",
  unit,
  width = 96,
  height = 24,
  fill = true,
  tooltip = true,
  className,
}: {
  values: readonly (number | null | undefined)[];
  tone?: keyof typeof TONE;
  /** Unit for the summary, e.g. "kbps". */
  unit?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  tooltip?: boolean;
  className?: string;
}) {
  const gradId = useId();
  const g = sparkGeometry(values, width, height);
  const summary = sparkSummary(values, unit);
  const body = (
    <span
      data-slot="sparkline"
      data-tone={tone}
      role="img"
      aria-label={summary}
      tabIndex={tooltip ? 0 : undefined}
      style={{ width, height }}
      className={cn(
        "inline-block shrink-0 rounded-sm align-middle outline-none focus-visible:ring-2 focus-visible:ring-ring",
        TONE[tone],
        className,
      )}
    >
      {g.count < 2 ? (
        <span
          aria-hidden
          className="grid h-full place-items-center text-xs text-muted-foreground"
        >
          &ndash;
        </span>
      ) : (
        <svg
          aria-hidden
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block overflow-visible"
        >
          {fill ? (
            <>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="currentColor"
                    stopOpacity="0.25"
                  />
                  <stop
                    offset="100%"
                    stopColor="currentColor"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>
              <path d={g.area} fill={`url(#${gradId})`} stroke="none" />
            </>
          ) : null}
          <path
            d={g.line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {g.last ? (
            <circle cx={g.last.x} cy={g.last.y} r="2" fill="currentColor" />
          ) : null}
        </svg>
      )}
    </span>
  );
  return tooltip ? <Hint content={summary}>{body}</Hint> : body;
}
