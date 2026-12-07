import {
  AnimatedNumber,
  AnimatedPercent,
} from "@/registry/bases/radix/components/animated-number";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  legendRows,
  segmentFill,
  type SegmentInput,
  type SegmentPalette,
  segmentShares,
} from "@/registry/bases/radix/components/segment-bar-logic";
import { wholePercentText } from "@/registry/bases/radix/lib/percent-text";
import { cn } from "@/registry/bases/radix/lib/utils";

export type Tone = "neutral" | "info" | "success" | "warning" | "error";

export const TONE_FILL: Record<Tone, string> = {
  neutral: "bg-muted-foreground/50",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
};

export type SegmentBarSegment = SegmentInput & {
  /** A status colour. Leave it out and the bar's `palette` colours the part. */
  tone?: Tone;
  /** Its place in the palette (default: its position), so a part keeps its colour when others are left out. */
  fillIndex?: number;
  /** A CSS colour over `tone` and the palette, e.g. a shade from `colorRamp` for the ordered parts of one category. */
  color?: string;
};

export function SegmentBar({
  segments,
  label = "Breakdown",
  legend = "inline",
  size = "sm",
  palette = "ramp",
  className,
}: {
  segments: readonly SegmentBarSegment[];
  /** Accessible name of the whole, e.g. "Visits by place". Read for `list` and `none` legends; unused for `inline`. */
  label?: string;
  legend?: "inline" | "list" | "none";
  /** sm: a hairline for a tile; md: a bar for a card. */
  size?: "sm" | "md";
  /** Fills of parts without a `tone`. */
  palette?: SegmentPalette;
  className?: string;
}) {
  const shares = segmentShares(segments);
  const fill = (s: SegmentBarSegment, i: number) =>
    s.color
      ? undefined
      : s.tone
        ? TONE_FILL[s.tone]
        : segmentFill(s.fillIndex ?? i, palette);
  const paint = (s: SegmentBarSegment) =>
    s.color ? { backgroundColor: s.color } : undefined;
  const named = (s: SegmentBarSegment) =>
    s.group ? `${s.group} · ${s.label}` : s.label;
  const name = segments
    .map(
      (s, i) =>
        `${named(s)} ${s.value.toLocaleString("en-US")} (${wholePercentText(shares[i] ?? 0)})`,
    )
    .join(", ");
  return (
    <span
      data-slot="segment-bar"
      className={cn(
        "flex flex-col",
        legend === "list" ? "gap-3" : "gap-1.5",
        className,
      )}
    >
      {legend === "none" ? (
        <span className="sr-only">{`${label}: ${name}`}</span>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "flex w-full gap-px overflow-hidden rounded-full bg-muted forced-colors:border forced-colors:border-[CanvasText]",
          size === "md" ? "h-3" : "h-1.5",
        )}
      >
        {segments.map((s, i) =>
          s.value > 0 ? (
            <Hint
              key={s.key ?? String(i)}
              content={`${named(s)}: ${s.value.toLocaleString("en-US")}`}
            >
              <span
                className={cn(
                  "h-full transition-[width] duration-700 ease-[var(--ease-out-strong)] motion-reduce:transition-none",
                  fill(s, i),
                )}
                style={{ ...paint(s), width: `${(shares[i] ?? 0) * 100}%` }}
              />
            </Hint>
          ) : null,
        )}
      </span>
      {legend === "inline" ? (
        <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          {segments.map((s, i) => (
            <span
              key={s.key ?? String(i)}
              className="inline-flex items-center gap-1"
            >
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", fill(s, i))}
                style={paint(s)}
              />
              {named(s)}
              <AnimatedNumber value={s.value} className="text-foreground" />
            </span>
          ))}
        </span>
      ) : legend === "list" ? (
        <ul aria-label={label} className="grid gap-1.5 text-sm">
          {legendRows(segments).map((row) => {
            if (row.kind === "group") {
              const first = segments[row.first];
              return (
                <li
                  key={`group:${row.label}:${row.first}`}
                  className="flex items-center gap-2"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-2.5 shrink-0 rounded-sm",
                      first ? fill(first, row.first) : undefined,
                    )}
                    style={first ? paint(first) : undefined}
                  />
                  <span className="min-w-0 flex-1 truncate">{row.label}</span>
                  <AnimatedNumber value={row.value} />
                  <span className="w-10 text-right text-xs text-muted-foreground">
                    <AnimatedPercent share={row.share} cue={false} />
                  </span>
                </li>
              );
            }
            const s = segments[row.index];
            if (!s) return null;
            const i = row.index;
            return (
              <li
                key={s.key ?? String(i)}
                className={cn(
                  "flex items-center gap-2",
                  row.nested && "ml-1 border-l border-edge pl-3.5",
                )}
              >
                <span
                  aria-hidden
                  className={cn("size-2.5 shrink-0 rounded-sm", fill(s, i))}
                  style={paint(s)}
                />
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate",
                    row.nested && "text-muted-foreground",
                  )}
                >
                  {row.nested ? (
                    <span className="sr-only">{`${s.group} · `}</span>
                  ) : null}
                  {s.label}
                </span>
                <AnimatedNumber value={s.value} />
                <span className="w-10 text-right text-xs text-muted-foreground">
                  <AnimatedPercent share={shares[i] ?? 0} cue={false} />
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </span>
  );
}
