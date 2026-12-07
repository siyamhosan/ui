export const RUN_GAP_MS = 5 * 60_000;

export type TimelineEventLike = {
  id: string;
  ts: number;
  kind: string;
  sender: { userId: string };
};

export type TimelineEntry<E extends TimelineEventLike> =
  | { type: "day"; key: string; ts: number }
  | {
      type: "message";
      key: string;
      event: E;
      runStart: boolean;
      runEnd: boolean;
    };

export function dayKeyOf(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const joins = (a: TimelineEventLike, b: TimelineEventLike) =>
  a.kind !== "notice" &&
  b.kind !== "notice" &&
  a.sender.userId === b.sender.userId &&
  b.ts - a.ts <= RUN_GAP_MS &&
  dayKeyOf(a.ts) === dayKeyOf(b.ts);

export function layoutTimeline<E extends TimelineEventLike>(
  events: readonly E[],
): TimelineEntry<E>[] {
  const out: TimelineEntry<E>[] = [];
  let day: string | null = null;
  events.forEach((event, i) => {
    const key = dayKeyOf(event.ts);
    if (key !== day) {
      out.push({ type: "day", key: `day-${key}`, ts: event.ts });
      day = key;
    }
    const prev = events[i - 1];
    const next = events[i + 1];
    out.push({
      type: "message",
      key: event.id,
      event,
      runStart: !prev || !joins(prev, event),
      runEnd: !next || !joins(event, next),
    });
  });
  return out;
}

export function isNearBottom(
  el: { scrollTop: number; scrollHeight: number; clientHeight: number },
  slack = 80,
): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= slack;
}
