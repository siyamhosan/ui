import { relativeDayLabel } from "@/registry/bases/radix/components/activity-timeline-logic";
import {
  addZonedDays,
  zonedDayKey,
} from "@/registry/bases/radix/components/zone-math";

/** Free-form source key; label and icon come from the `categories` prop. */
export type NotificationCategory = string;

export type NotificationTone = "info" | "success" | "warning" | "error";

export type NotificationItem = {
  id: string;
  title: string;
  body?: string;
  /** ISO timestamp. */
  at: string;
  category: NotificationCategory;
  read: boolean;
  /** Someone addressed this person directly. */
  mention?: boolean;
  tone?: NotificationTone;
  /** Hidden until this ISO instant. */
  snoozedUntil?: string;
};

export type NotificationTab = "all" | "unread" | "mentions";

export const NOTIFICATION_TABS: readonly {
  value: NotificationTab;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "mentions", label: "Mentions" },
];

export type NotificationDay = { day: string; items: NotificationItem[] };

const validTime = (iso: string) => !Number.isNaN(new Date(iso).getTime());

export function visibleNotifications(
  items: readonly NotificationItem[],
  now: Date,
): NotificationItem[] {
  return items.filter(
    (n) =>
      validTime(n.at) &&
      !(
        n.snoozedUntil &&
        validTime(n.snoozedUntil) &&
        new Date(n.snoozedUntil).getTime() > now.getTime()
      ),
  );
}

export function filterByTab(
  items: readonly NotificationItem[],
  tab: NotificationTab,
): NotificationItem[] {
  if (tab === "unread") return items.filter((n) => !n.read);
  if (tab === "mentions") return items.filter((n) => n.mention);
  return [...items];
}

export function unreadCount(items: readonly NotificationItem[]): number {
  return items.reduce((sum, n) => sum + (n.read ? 0 : 1), 0);
}

export function badgeText(count: number): string {
  if (count <= 0) return "";
  return count > 99 ? "99+" : String(count);
}

export function bellLabel(count: number): string {
  if (count <= 0) return "Notifications";
  return `Notifications, ${count} unread`;
}

export function tabCounts(
  items: readonly NotificationItem[],
): Record<NotificationTab, number> {
  return {
    all: items.length,
    unread: unreadCount(items),
    mentions: items.filter((n) => n.mention).length,
  };
}

export function groupNotifications(
  items: readonly NotificationItem[],
  timeZone: string,
): NotificationDay[] {
  const sorted = items
    .filter((n) => validTime(n.at))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const days: NotificationDay[] = [];
  for (const item of sorted) {
    const day = zonedDayKey(new Date(item.at).getTime(), timeZone);
    const last = days[days.length - 1];
    if (last?.day === day) last.items.push(item);
    else days.push({ day, items: [item] });
  }
  return days;
}

export { relativeDayLabel };

export function markRead(
  items: readonly NotificationItem[],
  id: string,
): NotificationItem[] {
  return items.map((n) => (n.id === id ? { ...n, read: true } : n));
}

export function markAllRead(
  items: readonly NotificationItem[],
): NotificationItem[] {
  return items.map((n) => (n.read ? n : { ...n, read: true }));
}

export function snooze(
  items: readonly NotificationItem[],
  id: string,
  until: Date,
): NotificationItem[] {
  return items.map((n) =>
    n.id === id ? { ...n, snoozedUntil: until.toISOString() } : n,
  );
}

export function newArrivals(
  previous: ReadonlySet<string> | null,
  items: readonly NotificationItem[],
): NotificationItem[] {
  if (previous === null) return [];
  return items.filter((n) => !previous.has(n.id) && !n.read);
}

export function announceNew(
  previous: ReadonlySet<string> | null,
  items: readonly NotificationItem[],
): string | null {
  const fresh = newArrivals(previous, items);
  if (fresh.length === 0) return null;
  if (fresh.length === 1) return `New notification: ${fresh[0]?.title}`;
  return `${fresh.length} new notifications`;
}

export function moveIndex(
  current: number,
  key: string,
  length: number,
): number | null {
  if (length <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  if (key === "ArrowDown") return Math.min(length - 1, current + 1);
  if (key === "ArrowUp") return Math.max(0, current - 1);
  return null;
}

export function startOfTomorrow(now: Date, timeZone: string): Date {
  return new Date(addZonedDays(now.getTime(), 1, timeZone));
}
