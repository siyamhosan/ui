"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import {
  type ActivityEvent,
  type ActivitySort,
  centeredScrollTop,
  groupByDay,
  relativeDayLabel,
  UNDATED_DAY,
} from "@/registry/bases/radix/components/activity-timeline-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  Timeline,
  TimelineItem,
} from "@/registry/bases/radix/components/timeline";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { ActivityEvent } from "@/registry/bases/radix/components/activity-timeline-logic";

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p === document.body || p === document.documentElement) return null;
    if (/auto|scroll|overlay/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

export function ActivityTimeline({
  events,
  now,
  timeZone = "UTC",
  sort = "newest",
  undatedLabel = "Undated",
  label = "activity",
  loading,
  error,
  onRetry,
  empty = "No activity yet",
  highlightId,
  highlightLabel = "Highlighted",
  className,
}: {
  events: readonly ActivityEvent[];
  /** Reference "today" for Today/Yesterday labels. Defaults to the clock after mount. */
  now?: Date;
  /** IANA zone, or "browser" (UTC until hydrated, then the viewer's zone). */
  timeZone?: string | "browser";
  /** `newest` sorts and groups by day; `none` keeps the order you pass. */
  sort?: ActivitySort;
  /** Heading of the group holding events with no usable time. */
  undatedLabel?: string;
  /** Plural noun for announcements and the default error copy. */
  label?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Shown when there are no (valid) events. */
  empty?: ReactNode;
  /** The event to mark and centre in its nearest scroll container when it first renders. */
  highlightId?: string | null;
  /** Tag on the marked event, also its screen-reader prefix. */
  highlightLabel?: string;
  className?: string;
}) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const scrolledTo = useRef<string | null>(null);
  // Reading the clock or the browser zone during render would differ between
  // server and client, so both settle in an effect.
  const [clock, setClock] = useState<Date | undefined>();
  const [browserZone, setBrowserZone] = useState("UTC");
  useEffect(() => {
    if (!now) setClock(new Date());
    if (timeZone === "browser")
      setBrowserZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, [now, timeZone]);
  const zone = timeZone === "browser" ? browserZone : timeZone;
  const reference = now ?? clock;
  const days = groupByDay(events, zone, sort);
  const highlightShown =
    !!highlightId && events.some((e) => e.id === highlightId);
  useEffect(() => {
    if (!highlightId || !highlightShown || scrolledTo.current === highlightId)
      return;
    const el = root.current?.querySelector<HTMLElement>(
      `[data-event-id="${CSS.escape(highlightId)}"]`,
    );
    if (!el) return;
    scrolledTo.current = highlightId;
    const box = scrollParent(el);
    if (!box) {
      el.scrollIntoView({ block: "center" });
      return;
    }
    const rect = box.getBoundingClientRect();
    const item = el.getBoundingClientRect();
    box.scrollTop = centeredScrollTop(
      {
        scrollTop: box.scrollTop,
        clientHeight: box.clientHeight,
        top: rect.top + box.clientTop,
      },
      item,
    );
  }, [highlightId, highlightShown]);
  return (
    <ViewState
      label={label}
      count={days.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      empty={
        typeof empty === "string" ? (
          <EmptyState size="md" title={empty} />
        ) : (
          empty
        )
      }
      className={cn("min-w-0", className)}
    >
      <div
        ref={root}
        data-slot="activity-timeline"
        className="flex min-w-0 flex-col gap-5"
      >
        {days.map(({ day, events: items }, di) => (
          // Index key: sort="none" can repeat a day.
          <section key={di} aria-labelledby={`${uid}-${di}`}>
            <h4
              id={`${uid}-${di}`}
              className="mb-2 text-xs font-medium text-muted-foreground"
            >
              {day === UNDATED_DAY
                ? undatedLabel
                : (reference && relativeDayLabel(day, reference, zone)) || (
                    <LocalTime
                      value={`${day}T12:00:00Z`}
                      format="date"
                      timeZone="UTC"
                    />
                  )}
            </h4>
            <Timeline>
              {items.map((e) => {
                const marked = e.id === highlightId;
                return (
                  <TimelineItem key={e.id} tone={marked ? "warning" : e.tone}>
                    <div
                      data-event-id={e.id}
                      data-highlighted={marked || undefined}
                      className={cn(
                        "grid min-w-0 gap-0.5",
                        marked &&
                          "rounded-md border-l-[3px] border-warning bg-warning-soft px-2 py-1.5",
                      )}
                    >
                      {marked ? (
                        <span className="mb-0.5 inline-flex w-fit rounded-sm bg-warning/20 px-1.5 text-xs font-medium text-foreground">
                          {highlightLabel}
                        </span>
                      ) : null}
                      <p className="text-sm leading-5 break-words">
                        {e.actor ? (
                          <>
                            <span className="font-medium">{e.actor}</span>{" "}
                          </>
                        ) : null}
                        <span className="text-muted-foreground">
                          {e.action}
                        </span>
                        {e.target ? (
                          <>
                            {" "}
                            <span className="font-medium">{e.target}</span>
                          </>
                        ) : null}
                      </p>
                      {e.detail ? (
                        <p className="text-sm break-words text-muted-foreground">
                          {e.detail}
                        </p>
                      ) : null}
                      {e.media ? <div className="mt-1">{e.media}</div> : null}
                      {e.at && day !== UNDATED_DAY ? (
                        <LocalTime
                          value={e.at}
                          format="time"
                          timeZone={zone}
                          className="text-xs text-muted-foreground tabular-nums"
                        />
                      ) : null}
                    </div>
                  </TimelineItem>
                );
              })}
            </Timeline>
          </section>
        ))}
      </div>
    </ViewState>
  );
}
