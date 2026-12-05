import type { ReactNode } from "react";

export type ActivityEvent = {
  id: string;
  /** ISO timestamp. Events without a usable one go in an undated group. */
  at?: string;
  actor?: string;
  /** Verb phrase, e.g. "approved the request". */
  action: string;
  target?: string;
  detail?: string;
  tone?: "success" | "warning" | "error" | "info" | "neutral";
  /** Content under the event text and detail, e.g. a thumbnail or file chip. */
  media?: ReactNode;
};

export type ActivitySort = "newest" | "none";

export const UNDATED_DAY = "undated";

const timeOf = (e: ActivityEvent): number =>
  e.at === undefined ? Number.NaN : new Date(e.at).getTime();

export type ActivityDay = { day: string; events: ActivityEvent[] };

export function dayKey(date: Date, timeZone = "UTC"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function groupByDay(
  events: readonly ActivityEvent[],
  timeZone = "UTC",
  sort: ActivitySort = "newest",
): ActivityDay[] {
  const ordered =
    sort === "none"
      ? [...events]
      : [
          ...events
            .filter((e) => !Number.isNaN(timeOf(e)))
            .sort((a, b) => timeOf(b) - timeOf(a)),
          ...events.filter((e) => Number.isNaN(timeOf(e))),
        ];
  const days: ActivityDay[] = [];
  for (const event of ordered) {
    const t = timeOf(event);
    const day = Number.isNaN(t) ? UNDATED_DAY : dayKey(new Date(t), timeZone);
    const last = days[days.length - 1];
    if (last?.day === day) last.events.push(event);
    else days.push({ day, events: [event] });
  }
  return days;
}

export function relativeDayLabel(
  day: string,
  now: Date,
  timeZone = "UTC",
): string | null {
  if (day === dayKey(now, timeZone)) return "Today";
  // Step back one calendar day from today's key, so DST days stay correct.
  const [y, m, d] = dayKey(now, timeZone).split("-").map(Number);
  const yesterday = new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, (d ?? 1) - 1))
    .toISOString()
    .slice(0, 10);
  return day === yesterday ? "Yesterday" : null;
}

export function centeredScrollTop(
  container: { scrollTop: number; clientHeight: number; top: number },
  item: { top: number; height: number },
): number {
  return Math.max(
    0,
    container.scrollTop +
      item.top -
      container.top -
      (container.clientHeight - item.height) / 2,
  );
}
