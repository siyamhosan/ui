"use client";

import {
  MoonIcon,
  SunIcon,
  SunriseIcon,
  SunsetIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { type CSSProperties, useId } from "react";

import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

import { Hint } from "@/registry/bases/radix/components/hint";
import { formatInstant } from "@/registry/bases/radix/components/local-time";
import {
  axisTicks,
  clockLabel,
  crowdedWindows,
  type DayAxis,
  dayAxis,
  dayAxisMarks,
  dayAxisPercent,
  dayMinutes,
  findConflicts,
  nowPercent,
  overlappingIds,
  type PlacedSpan,
  placeOnDayAxis,
  placeSpans,
  skyGradient,
  skyMarker,
  type SkyRange,
  skyStops,
  spanDuration,
  timeSpanText,
} from "@/registry/bases/radix/components/schedule-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

export type ScheduleItem = {
  id: string;
  startsAt: string;
  endsAt: string;
  /** Short text inside the bar, e.g. "Design review". */
  label: string;
  tone?: StatusTone;
  /** With `days`: the key of the column the bar sits in (its day). Default: the column its start falls in. */
  column?: string;
};

export type ScheduleHeading = {
  id: string;
  label: string;
  /** The full name when `label` is a short form; read out and shown on hover. */
  fullLabel?: string;
};

export type ScheduleLane = {
  id: string;
  /** Row heading, e.g. a room, person or machine. Long headings wrap; they are never cut off. */
  label: string;
  /** The full name when `label` is a short form (e.g. an abbreviated name); read out and shown on hover. */
  fullLabel?: string;
  /** Headings over this lane, outermost first (e.g. floor, then day). */
  groups?: readonly ScheduleHeading[];
  items: readonly ScheduleItem[];
};

const HEAD_REM = 7;

type LaneRun = { heading: ScheduleHeading | null; lanes: ScheduleLane[] };

function runsAt(lanes: readonly ScheduleLane[], depth: number): LaneRun[] {
  const runs: LaneRun[] = [];
  for (const lane of lanes) {
    const heading = lane.groups?.[depth] ?? null;
    const last = runs[runs.length - 1];
    if (last && last.heading?.id === heading?.id) last.lanes.push(lane);
    else runs.push({ heading, lanes: [lane] });
  }
  return runs;
}

function clockMinute(atMs: number, timezone: string): number {
  const iso = new Date(atMs).toISOString();
  return dayMinutes({ id: "", startsAt: iso, endsAt: iso }, timezone).from;
}

function clockRanges(axis: DayAxis): SkyRange[] {
  return axis.segments.map((s) => ({
    fromPercent: dayAxisPercent(s.from, axis),
    toPercent: dayAxisPercent(s.to, axis),
    from: s.from,
    to: s.to,
  }));
}

function windowRange(
  c: { start: string; end: string },
  timezone: string,
): SkyRange[] {
  if (Number.isNaN(Date.parse(c.start)) || Number.isNaN(Date.parse(c.end)))
    return [];
  const m = dayMinutes({ id: "", startsAt: c.start, endsAt: c.end }, timezone);
  return [{ fromPercent: 0, toPercent: 100, from: m.from, to: m.to }];
}

const SKY_ICON = {
  sunrise: SunriseIcon,
  noon: SunIcon,
  sunset: SunsetIcon,
  midnight: MoonIcon,
} as const;

function SkyIcon(props: {
  marker: keyof typeof SKY_ICON;
  /** Hangs left of the label so the time stays centred on its tick. */
  hang?: boolean;
}) {
  const Icon = SKY_ICON[props.marker];
  return (
    <Icon
      aria-hidden
      data-slot="schedule-sky-marker"
      className={cn(
        "size-3.5 shrink-0",
        props.marker === "midnight"
          ? "text-[color:var(--sky-moon-ink)]"
          : "text-[color:var(--sky-sun-ink)]",
        props.hang && "absolute top-1/2 right-full mr-0.5 -translate-y-1/2",
      )}
    />
  );
}

function HeadingLabel({
  label,
  fullLabel,
  className,
  style,
}: {
  label: string;
  fullLabel?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Hint content={fullLabel} side="right">
      {/* A short label takes focus so keyboard and touch reach the full name. */}
      <span
        aria-hidden={fullLabel ? undefined : true}
        tabIndex={fullLabel ? 0 : undefined}
        style={style}
        className={cn(
          "sticky left-0 z-20 min-w-0 bg-surface px-3 py-2 text-sm leading-tight font-medium break-words",
          fullLabel &&
            "rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className,
        )}
      >
        {fullLabel ? (
          <>
            <span aria-hidden>{label}</span>
            <span className="sr-only">{fullLabel}</span>
          </>
        ) : (
          label
        )}
      </span>
    </Hint>
  );
}

export type ScheduleDayColumn = {
  key: string;
  /** Column heading, e.g. "Sat 14 Nov". */
  label: string;
  /** ISO instants bounding the column's axis. */
  start: string;
  end: string;
};

const ROW_REM = 2;
const LANE_PAD_REM = 0.5;

const hourFmt: Intl.DateTimeFormatOptions = {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
};

function timeRange(item: ScheduleItem, timezone: string) {
  const a = formatInstant(item.startsAt, {
    format: hourFmt,
    timeZone: timezone,
  });
  const b = formatInstant(item.endsAt, { format: hourFmt, timeZone: timezone });
  return `${a}–${b}`;
}

function Bar({
  item,
  placed,
  conflict,
  clashLabels,
  laneLabel,
  selected,
  timezone,
  onSelect,
}: {
  item: ScheduleItem;
  placed: PlacedSpan;
  conflict: boolean;
  /** Labels of the items this one overlaps. */
  clashLabels: string[];
  laneLabel: string;
  selected: boolean;
  timezone: string;
  onSelect?: (id: string) => void;
}) {
  const range = timeRange(item, timezone);
  const style: CSSProperties = {
    left: `${placed.left}%`,
    width: `${Math.min(placed.width, 100 - placed.left)}%`,
    top: `${LANE_PAD_REM + placed.row * ROW_REM}rem`,
    height: `${ROW_REM - 0.25}rem`,
  };
  const trigger = (
    <button
      type="button"
      data-slot="schedule-bar"
      data-conflict={conflict || undefined}
      aria-pressed={onSelect ? selected : undefined}
      aria-label={`${item.label}, ${range}${conflict ? ", overlaps another item" : ""}`}
      onClick={() => onSelect?.(item.id)}
      style={style}
      // Each bar is its own size container: the label only shows once the bar
      // is wide enough to hold it, the time range once it is wider still.
      className={cn(
        TONE_VAR[item.tone ?? "neutral"],
        "@container absolute flex min-w-0 cursor-pointer items-center gap-1 overflow-hidden border bg-[color:var(--tone-soft)] px-1.5 text-left text-xs transition-[box-shadow] duration-[var(--dur-base)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none",
        "rounded-md border-[color:var(--tone)]/40 hover:border-[color:var(--tone)]",
        !onSelect && "cursor-default",
        placed.clippedStart && "rounded-l-none border-l-0",
        placed.clippedEnd && "rounded-r-none border-r-0",
        conflict && "border-dashed border-destructive",
        selected && "ring-2 ring-primary",
      )}
    >
      {conflict ? (
        <TriangleAlertIcon
          aria-hidden
          className="hidden size-3 shrink-0 text-destructive @min-[1.5rem]:block"
        />
      ) : null}
      <span className="hidden min-w-0 truncate font-medium @min-[3.5rem]:inline">
        {item.label}
      </span>
      <span className="hidden shrink-0 text-muted-foreground tabular-nums @min-[11rem]:inline">
        {range}
      </span>
    </button>
  );
  const details = (
    <ScheduleDetails
      item={item}
      range={range}
      laneLabel={laneLabel}
      clashLabels={clashLabels}
      timezone={timezone}
    />
  );
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{trigger}</TooltipTrigger>
        <TooltipContent side="top" className="max-w-64 px-3 py-2">
          {details}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function ScheduleDetails({
  item,
  range,
  laneLabel,
  clashLabels,
  timezone,
}: {
  item: ScheduleItem;
  range: string;
  laneLabel: string;
  clashLabels: string[];
  timezone: string;
}) {
  const duration = spanDuration(item);
  return (
    <div data-slot="schedule-details" className="grid gap-1 text-xs">
      <p className="text-sm font-medium break-words">{item.label}</p>
      <p className="tabular-nums">
        {range} <span className="text-background/60">{timezone}</span>
        {duration ? (
          <span className="text-background/60"> · {duration}</span>
        ) : null}
      </p>
      <p className="text-background/60">{laneLabel}</p>
      {clashLabels.length ? (
        <p className="flex items-start gap-1 font-medium">
          <TriangleAlertIcon aria-hidden className="mt-0.5 size-3 shrink-0" />
          <span>Overlaps {clashLabels.join(", ")}</span>
        </p>
      ) : null}
    </div>
  );
}

export function ScheduleTimeline({
  lanes,
  windowStart = "",
  windowEnd = "",
  timezone,
  nowMs,
  selectedId,
  onSelect,
  hideLaneLabels,
  days,
  axis = "window",
  showSky = false,
  overlapAt = 3,
  itemNoun = "items",
  label = "Schedule",
  emptyLabel = "Nothing scheduled",
  className,
}: {
  lanes: readonly ScheduleLane[];
  /** ISO instants bounding the visible axis (window axis, one column). */
  windowStart?: string;
  windowEnd?: string;
  /** IANA zone for labels and axis ticks, e.g. "Europe/London". */
  timezone: string;
  /** The "now" line (window axis only). */
  nowMs?: number;
  selectedId?: string;
  /** Makes bars buttons. */
  onSelect?: (id: string) => void;
  /** Hides each lane's own heading (e.g. single-lane strips, or lanes named by `groups`). */
  hideLaneLabels?: boolean;
  /** `window` spans `windowStart` to `windowEnd`; `time-of-day` is a clock-time axis in `timezone`. */
  axis?: "window" | "time-of-day";
  /** Tints the axis by time of day and marks sunrise, noon, sunset and midnight. */
  showSky?: boolean;
  /** Items running at once in a lane that count as an overlap and show a warning. Default 3. */
  overlapAt?: number;
  /** What the items are, for the overlap line: "3 slots run at the same time, …". */
  itemNoun?: string;
  /** Accessible name of the whole schedule. */
  label?: string;
  /** Shown in a lane without items (one-window timelines only). */
  emptyLabel?: string;
  /** Days side by side, one column and one axis each; leave out for a single window. */
  days?: readonly ScheduleDayColumn[];
  className?: string;
}) {
  const headId = useId();
  const clock: DayAxis | null =
    axis === "time-of-day"
      ? dayAxis(
          lanes.flatMap((l) => l.items.map((i) => dayMinutes(i, timezone))),
        )
      : null;
  const clockMarks = clock ? dayAxisMarks(clock) : null;
  const columns = (
    !clock && days?.length
      ? days
      : [
          {
            key: "window",
            label: undefined,
            start: windowStart,
            end: windowEnd,
          },
        ]
  ).map((c) => ({
    ...c,
    ticks: clockMarks
      ? clockMarks.ticks.map((t) => ({
          key: t.minute,
          percent: t.percent,
          label: clockLabel(t.minute),
          marker: showSky ? skyMarker(t.minute) : null,
        }))
      : axisTicks(c.start, c.end, timezone).map((t) => ({
          key: t.atMs,
          percent: t.percent,
          label: formatInstant(t.atMs, { format: hourFmt, timeZone: timezone }),
          marker: showSky ? skyMarker(clockMinute(t.atMs, timezone)) : null,
        })),
    sky: showSky
      ? skyGradient(
          skyStops(clock ? clockRanges(clock) : windowRange(c, timezone)),
        )
      : null,
    breaks: clockMarks?.breaks ?? [],
    now:
      clock || nowMs === undefined ? null : nowPercent(nowMs, c.start, c.end),
  }));
  const multi = columns.length > 1;
  const inColumn = (
    item: ScheduleItem,
    c: { key: string; start: string; end: string },
  ) => {
    if (!multi) return true;
    // A bar sits in one column only, even where padded day windows overlap.
    if (item.column !== undefined) return item.column === c.key;
    const at = Date.parse(item.startsAt);
    return at >= Date.parse(c.start) && at < Date.parse(c.end);
  };
  const place = (
    items: readonly ScheduleItem[],
    c: { start: string; end: string },
  ) =>
    clock
      ? placeOnDayAxis(
          items.map((i) => ({ id: i.id, ...dayMinutes(i, timezone) })),
          clock,
        )
      : placeSpans(items, c.start, c.end);
  const conflicts = lanes.reduce(
    (n, l) => n + findConflicts(l.items, overlapAt).size,
    0,
  );
  const at = (ms: number) =>
    formatInstant(ms, { format: hourFmt, timeZone: timezone }) ?? "";
  const depth = Math.max(0, ...lanes.map((l) => l.groups?.length ?? 0));
  const laneHead = hideLaneLabels ? 0 : HEAD_REM;
  const headRem = depth * HEAD_REM + laneHead;
  const tracks = `repeat(${columns.length}, minmax(0, 1fr))`;
  const laneCols = `${laneHead ? `${laneHead}rem ` : ""}${tracks}`;
  const headCols = `${headRem ? `${headRem}rem ` : ""}${tracks}`;

  const marks = (c: (typeof columns)[number]) => (
    <>
      {c.sky ? (
        <span
          aria-hidden
          className="absolute inset-0 opacity-50"
          style={{ backgroundImage: c.sky }}
        />
      ) : null}
      {c.ticks.map((t) => (
        <span
          key={t.key}
          aria-hidden
          className="absolute inset-y-0 w-px bg-edge/60"
          style={{ left: `${t.percent}%` }}
        />
      ))}
      {c.breaks.map((b) => (
        <span
          key={b.percent}
          aria-hidden
          data-slot="schedule-break"
          className="absolute inset-y-0 -translate-x-1/2 border-x border-dashed border-edge bg-muted/60"
          style={{ left: `${b.percent}%`, width: `${b.width}%` }}
        />
      ))}
    </>
  );

  const renderLane = (lane: ScheduleLane) => {
    const placedBy = columns.map((c) =>
      place(
        lane.items.filter((i) => inColumn(i, c)),
        c,
      ),
    );
    // One height per lane, so the lane reads as one row across the days.
    const rows = Math.max(1, ...placedBy.flat().map((p) => p.row + 1));
    const clash = findConflicts(lane.items, overlapAt);
    const crowded = crowdedWindows(lane.items, overlapAt).windows;
    const byId = new Map(lane.items.map((i) => [i.id, i]));
    const where = (lane.groups ?? []).map((g) => g.fullLabel ?? g.label);
    const laneLabel = [...where, lane.fullLabel ?? lane.label].join(" · ");
    return (
      <section
        key={lane.id}
        aria-label={lane.fullLabel ?? lane.label}
        className="grid border-b border-edge last:border-b-0"
        style={{ gridTemplateColumns: laneCols }}
      >
        {hideLaneLabels ? null : (
          <HeadingLabel
            label={lane.label}
            fullLabel={lane.fullLabel}
            className={depth ? "@max-[40rem]:static" : undefined}
            style={depth ? { left: `${depth * HEAD_REM}rem` } : undefined}
          />
        )}
        {columns.map((c, ci) => {
          const placed = placedBy[ci] ?? [];
          return (
            <div
              key={c.key}
              className={cn(
                "relative min-w-0",
                ci > 0 && "border-l border-edge",
              )}
              style={{
                minHeight: `${rows * ROW_REM + LANE_PAD_REM * 2 - 0.25}rem`,
              }}
            >
              {marks(c)}
              {c.now !== null ? (
                <span
                  aria-hidden
                  data-slot="schedule-now"
                  className="absolute inset-y-0 z-10 w-0.5 bg-primary"
                  style={{ left: `${c.now}%` }}
                />
              ) : null}
              {placed.length === 0 && !multi ? (
                <p className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">
                  {emptyLabel}
                </p>
              ) : null}
              <ul
                aria-label={multi ? c.label : undefined}
                className="absolute inset-0 list-none"
              >
                {placed.map((p) => {
                  const item = byId.get(p.id);
                  return item ? (
                    <li key={p.id}>
                      <Bar
                        item={item}
                        placed={p}
                        conflict={clash.has(p.id)}
                        clashLabels={
                          clash.has(p.id)
                            ? overlappingIds(lane.items, p.id).map(
                                (id) => byId.get(id)?.label ?? id,
                              )
                            : []
                        }
                        laneLabel={laneLabel}
                        selected={selectedId === p.id}
                        timezone={timezone}
                        onSelect={onSelect}
                      />
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          );
        })}
        {crowded.length > 0 ? (
          <p
            data-slot="schedule-overlap"
            className="pb-1.5 text-xs font-medium text-destructive"
            style={{ gridColumn: "1 / -1" }}
          >
            <span className="sticky left-0 flex items-start gap-1 px-3">
              <TriangleAlertIcon
                aria-hidden
                className="mt-0.5 size-3 shrink-0"
              />
              <span>
                {crowded
                  .map(
                    (w) =>
                      `${w.count} ${itemNoun} run at the same time, ${timeSpanText(at(w.from), at(w.to))}`,
                  )
                  .join("; ")}
              </span>
            </span>
          </p>
        ) : null}
      </section>
    );
  };

  // Headings outermost first: each run of lanes under one heading is a section
  // with the heading in its own column, spanning the lanes beside it.
  const renderLevel = (group: readonly ScheduleLane[], level: number) =>
    level >= depth
      ? group.map(renderLane)
      : runsAt(group, level).map((run, i) =>
          run.heading ? (
            <section
              // The run's place too: a heading may come back in a later run.
              key={`${run.heading.id}-${i}`}
              aria-label={run.heading.fullLabel ?? run.heading.label}
              data-slot="schedule-group"
              className="grid border-b border-edge last:border-b-0"
              style={{ gridTemplateColumns: `${HEAD_REM}rem minmax(0, 1fr)` }}
            >
              <HeadingLabel
                label={run.heading.label}
                fullLabel={run.heading.fullLabel}
                className={cn(
                  // Pinned only where the track keeps room beside the headings.
                  "self-stretch border-r border-edge @max-[40rem]:static",
                  level > 0 && "text-xs text-muted-foreground",
                )}
                style={{ left: `${level * HEAD_REM}rem` }}
              />
              <div className="min-w-0">{renderLevel(run.lanes, level + 1)}</div>
            </section>
          ) : (
            // Lanes without a heading at this level keep the column empty.
            <div
              key={`plain-${i}`}
              className="grid border-b border-edge last:border-b-0"
              style={{ gridTemplateColumns: `${HEAD_REM}rem minmax(0, 1fr)` }}
            >
              <span className="sticky left-0 bg-surface @max-[40rem]:static" />
              <div className="min-w-0">{renderLevel(run.lanes, level + 1)}</div>
            </div>
          ),
        );

  return (
    <div
      data-slot="schedule-timeline"
      className={cn(
        "@container min-w-0 overflow-x-auto rounded-xl border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <section
        aria-label={label}
        aria-describedby={headId}
        className="min-w-[40rem]"
        // A day column keeps room for a few bars; more days scroll sideways.
        style={
          multi
            ? { minWidth: `${headRem + columns.length * 15}rem` }
            : headRem > HEAD_REM
              ? { minWidth: `${headRem + 30}rem` }
              : undefined
        }
      >
        <p id={headId} className="sr-only">
          Times in {timezone}.{" "}
          {clock
            ? "Times of day, whatever the date; empty stretches are cut out. "
            : ""}
          {multi
            ? `${columns.length} days: ${columns.map((c) => c.label).join(", ")}. `
            : ""}
          {conflicts === 0
            ? "No overlaps."
            : `${conflicts} ${conflicts === 1 ? "item overlaps" : "items overlap"}.`}
        </p>
        <div
          aria-hidden
          className="grid border-b border-edge text-xs text-muted-foreground"
          style={{ gridTemplateColumns: headCols }}
        >
          <span
            className={cn(
              "sticky left-0 z-20 bg-surface px-3 py-1.5",
              multi && "self-end",
              headRem === 0 && "hidden",
              depth > 0 && "@max-[40rem]:static",
            )}
          >
            {timezone}
          </span>
          {columns.map((c, i) => (
            <div
              key={c.key}
              className={cn("min-w-0", i > 0 && "border-l border-edge")}
            >
              {c.label ? (
                <p
                  data-slot="schedule-day"
                  className="truncate px-2 pt-1.5 text-sm font-medium text-foreground"
                >
                  {c.label}
                </p>
              ) : null}
              <div className="relative h-7 overflow-hidden">
                {c.sky ? (
                  <span
                    aria-hidden
                    data-slot="schedule-sky"
                    className="absolute inset-0"
                    style={{ backgroundImage: c.sky }}
                  />
                ) : null}
                {c.breaks.map((b) => (
                  <span
                    key={b.percent}
                    className="absolute top-1.5 -translate-x-1/2 tracking-widest"
                    style={{ left: `${b.percent}%` }}
                  >
                    ⋯
                  </span>
                ))}
                {c.ticks.map((t, ti) => (
                  <span
                    key={t.key}
                    className={cn(
                      // Full ink: the time reads clearly on the lit header.
                      "absolute top-1.5 inline-flex items-center gap-0.5 font-medium whitespace-nowrap text-foreground tabular-nums",
                      // The first label starts at the edge instead of hanging off it.
                      t.percent === 0 && ti === 0
                        ? "translate-x-0 pl-1"
                        : t.percent === 100
                          ? "-translate-x-full pr-1"
                          : "-translate-x-1/2",
                    )}
                    style={{ left: `${t.percent}%` }}
                  >
                    {t.marker ? (
                      // At the axis edge it sits inline, where it can't be cut off.
                      <SkyIcon
                        marker={t.marker}
                        hang={!(t.percent === 0 && ti === 0)}
                      />
                    ) : null}
                    {t.label}
                  </span>
                ))}
                {c.now !== null ? (
                  <span
                    className="absolute inset-y-0 z-10 w-0.5 bg-primary"
                    style={{ left: `${c.now}%` }}
                  />
                ) : null}
              </div>
            </div>
          ))}
        </div>
        {renderLevel(lanes, 0)}
      </section>
    </div>
  );
}
