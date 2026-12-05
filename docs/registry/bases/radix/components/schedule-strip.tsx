"use client";

import {
  type ScheduleItem,
  ScheduleTimeline,
} from "@/registry/bases/radix/components/schedule-timeline";

export function ScheduleStrip({
  items,
  windowStart,
  windowEnd,
  timezone,
  nowMs,
  selectedId,
  onSelect,
  overlapAt,
  itemNoun,
  className,
}: {
  items: readonly ScheduleItem[];
  windowStart: string;
  windowEnd: string;
  /** IANA zone, e.g. "Europe/London". */
  timezone: string;
  nowMs?: number;
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Items running at once that count as an overlap and show a warning, 3 by default. */
  overlapAt?: number;
  /** What the items are, for the overlap line: "3 slots run at the same time, …". */
  itemNoun?: string;
  className?: string;
}) {
  return (
    <ScheduleTimeline
      hideLaneLabels
      lanes={[{ id: "windows", label: "Windows", items }]}
      windowStart={windowStart}
      windowEnd={windowEnd}
      timezone={timezone}
      nowMs={nowMs}
      selectedId={selectedId}
      onSelect={onSelect}
      overlapAt={overlapAt}
      itemNoun={itemNoun}
      className={className}
    />
  );
}
