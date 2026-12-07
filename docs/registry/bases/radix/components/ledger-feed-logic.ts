import type { ReactNode } from "react";

import {
  dayKey,
  relativeDayLabel,
  UNDATED_DAY,
} from "@/registry/bases/radix/components/activity-timeline-logic";

export type LedgerStatus = "pending" | "failed" | "reversed";

export type LedgerEntry = {
  id: string;
  /** ISO timestamp. Entries without a usable one go in an undated group. */
  at?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Key into the feed's `kinds`; an unknown kind gets a generic icon. */
  kind: string;
  /** Signed, in minor units when `currency` is set, otherwise in `unit`s. */
  amount: number;
  /** ISO 4217 code. Leave out for plain quantities such as stock units. */
  currency?: string;
  unit?: string;
  /** Balance in the same units after this entry. */
  balanceAfter?: number;
  status?: LedgerStatus;
  href?: string;
  meta?: ReactNode;
};

export type DaySubtotal = { currency?: string; unit?: string; total: number };

export type LedgerDay = {
  day: string;
  label: string;
  entries: LedgerEntry[];
  subtotal: DaySubtotal[];
};

export const ALL_KINDS = "all";

const timeOf = (e: LedgerEntry): number =>
  e.at === undefined ? Number.NaN : new Date(e.at).getTime();

/** Newest first, ties by id descending, undated entries last. */
export function sortEntries(entries: readonly LedgerEntry[]): LedgerEntry[] {
  return [...entries].sort((a, b) => {
    const ta = timeOf(a);
    const tb = timeOf(b);
    const na = Number.isNaN(ta);
    const nb = Number.isNaN(tb);
    if (na !== nb) return na ? 1 : -1;
    if (!na && ta !== tb) return tb - ta;
    return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
  });
}

export function dayLabel(day: string, now: Date, timeZone: string): string {
  if (day === UNDATED_DAY) return "Undated";
  const relative = relativeDayLabel(day, now, timeZone);
  if (relative) return relative;
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  const sameYear = day.slice(0, 4) === dayKey(now, timeZone).slice(0, 4);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

/** Net of settled entries per currency or unit; pending, failed and reversed entries are left out, and currencies are never summed together. */
export function daySubtotal(entries: readonly LedgerEntry[]): DaySubtotal[] {
  const totals = new Map<string, DaySubtotal>();
  for (const e of entries) {
    if (e.status) continue;
    const key = e.currency ? `c:${e.currency}` : `u:${e.unit ?? ""}`;
    const row = totals.get(key) ?? {
      currency: e.currency,
      unit: e.currency ? undefined : e.unit,
      total: 0,
    };
    row.total += e.amount;
    totals.set(key, row);
  }
  return [...totals.values()];
}

export function groupLedger(
  entries: readonly LedgerEntry[],
  {
    timeZone = "UTC",
    now = new Date(),
  }: { timeZone?: string; now?: Date } = {},
): LedgerDay[] {
  const days: LedgerDay[] = [];
  for (const entry of sortEntries(entries)) {
    const t = timeOf(entry);
    const day = Number.isNaN(t) ? UNDATED_DAY : dayKey(new Date(t), timeZone);
    const last = days[days.length - 1];
    if (last?.day === day) last.entries.push(entry);
    else {
      days.push({
        day,
        label: dayLabel(day, now, timeZone),
        entries: [entry],
        subtotal: [],
      });
    }
  }
  for (const d of days) d.subtotal = daySubtotal(d.entries);
  return days;
}

export function filterEntries(
  entries: readonly LedgerEntry[],
  kind: string,
): LedgerEntry[] {
  return kind === ALL_KINDS
    ? [...entries]
    : entries.filter((e) => e.kind === kind);
}

export function kindCounts(
  entries: readonly LedgerEntry[],
): Record<string, number> {
  const counts: Record<string, number> = { [ALL_KINDS]: entries.length };
  for (const e of entries) counts[e.kind] = (counts[e.kind] ?? 0) + 1;
  return counts;
}

/** Appends entries whose id is not yet present, keeping the existing order. */
export function mergePages(
  existing: readonly LedgerEntry[],
  incoming: readonly LedgerEntry[],
): LedgerEntry[] {
  const seen = new Set(existing.map((e) => e.id));
  const fresh = incoming.filter((e) => {
    if (seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  });
  return [...existing, ...fresh];
}

/** Ids of entries whose `balanceAfter` does not follow from the next older entry; neighbours without a balance or in another currency are skipped. */
export function checkBalances(entries: readonly LedgerEntry[]): string[] {
  const sorted = sortEntries(entries).filter((e) => e.status === undefined);
  const bad: string[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const newer = sorted[i];
    const older = sorted[i + 1];
    if (!newer || !older) continue;
    if (newer.balanceAfter === undefined || older.balanceAfter === undefined)
      continue;
    if (newer.currency !== older.currency || newer.unit !== older.unit)
      continue;
    if (older.balanceAfter + newer.amount !== newer.balanceAfter) {
      bad.push(newer.id);
    }
  }
  return bad;
}

export function statusText(entry: LedgerEntry): string {
  switch (entry.status) {
    case "pending":
      return "Pending";
    case "failed":
      return "Failed";
    case "reversed":
      return "Reversed";
    default:
      return "";
  }
}

export function formatUnits(
  amount: number,
  {
    unit,
    locale,
    signed = true,
  }: { unit?: string; locale?: string; signed?: boolean },
): { text: string; srText: string } {
  const n = new Intl.NumberFormat(locale).format(Math.abs(amount));
  const tail = unit ? ` ${unit}` : "";
  if (amount < 0) return { text: `−${n}${tail}`, srText: `minus ${n}${tail}` };
  if (amount > 0 && signed)
    return { text: `+${n}${tail}`, srText: `plus ${n}${tail}` };
  return { text: `${n}${tail}`, srText: `${n}${tail}` };
}

export function filterAnnouncement(
  count: number,
  kindLabel: string | null,
): string {
  const noun = kindLabel ? kindLabel.toLowerCase() : "entries";
  return `Showing ${count} ${noun}`;
}
