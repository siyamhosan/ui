export type RosterMeter = {
  state: "under" | "ok" | "full" | "over";
  /** "6 / 4-10". */
  label: string;
  percent: number;
  message: string;
};

export function rosterMeter(
  count: number,
  min: number,
  max: number,
): RosterMeter {
  const label = `${count} / ${min}-${max}`;
  const percent = max > 0 ? Math.min(100, Math.round((count / max) * 100)) : 0;
  if (count > max)
    return {
      state: "over",
      label,
      percent,
      message: `${count - max} over the limit`,
    };
  if (count < min)
    return {
      state: "under",
      label,
      percent,
      message: `Add ${min - count} more to reach the minimum`,
    };
  if (count === max) return { state: "full", label, percent, message: "Full" };
  return {
    state: "ok",
    label,
    percent,
    message: `${max - count} open ${max - count === 1 ? "slot" : "slots"}`,
  };
}

export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length) return next;
  const target = Math.max(0, Math.min(next.length - 1, to));
  const [item] = next.splice(from, 1);
  next.splice(target, 0, item as T);
  return next;
}

export function duplicateIds(
  members: readonly { id: string; key?: string }[],
): Set<string> {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const m of members) {
    const k = m.key ?? m.id;
    if (seen.has(k)) dupes.add(m.id);
    seen.add(k);
  }
  return dupes;
}

export function toggleLead<M extends { id: string; lead?: boolean }>(
  members: readonly M[],
  id: string,
): M[] {
  const wasLead = members.find((m) => m.id === id)?.lead;
  return members.map((m) => ({ ...m, lead: m.id === id && !wasLead }));
}

export function insertAt<T>(items: readonly T[], index: number, item: T): T[] {
  const next = [...items];
  next.splice(Math.max(0, Math.min(next.length, index)), 0, item);
  return next;
}
