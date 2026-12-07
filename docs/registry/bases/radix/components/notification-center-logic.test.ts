import { describe, expect, test } from "vitest";

import {
  announceNew,
  badgeText,
  bellLabel,
  filterByTab,
  groupNotifications,
  markAllRead,
  markRead,
  moveIndex,
  newArrivals,
  type NotificationItem,
  relativeDayLabel,
  snooze,
  startOfTomorrow,
  tabCounts,
  unreadCount,
  visibleNotifications,
} from "@/registry/bases/radix/components/notification-center-logic";

const NOW = new Date("2026-11-03T12:00:00Z");
const n = (
  id: string,
  at: string,
  over: Partial<NotificationItem> = {},
): NotificationItem => ({
  id,
  at,
  title: `t-${id}`,
  category: "registration",
  read: false,
  ...over,
});

const items = [
  n("a", "2026-11-03T10:00:00Z", { mention: true }),
  n("b", "2026-11-03T11:00:00Z", { read: true }),
  n("c", "2026-11-02T09:00:00Z"),
  n("bad", "nope"),
];

describe("visibleNotifications", () => {
  test("drops invalid dates and active snoozes", () => {
    const list = [
      ...items,
      n("s", "2026-11-03T08:00:00Z", { snoozedUntil: "2026-11-03T13:00:00Z" }),
      n("e", "2026-11-03T08:00:00Z", { snoozedUntil: "2026-11-03T11:00:00Z" }),
    ];
    expect(visibleNotifications(list, NOW).map((x) => x.id)).toEqual([
      "a",
      "b",
      "c",
      "e",
    ]);
  });
});

describe("tabs and counts", () => {
  const ok = visibleNotifications(items, NOW);
  test("filters", () => {
    expect(filterByTab(ok, "all")).toHaveLength(3);
    expect(filterByTab(ok, "unread").map((x) => x.id)).toEqual(["a", "c"]);
    expect(filterByTab(ok, "mentions").map((x) => x.id)).toEqual(["a"]);
  });
  test("counts", () => {
    expect(unreadCount(ok)).toBe(2);
    expect(tabCounts(ok)).toEqual({ all: 3, unread: 2, mentions: 1 });
  });
});

describe("bell", () => {
  test("badge text caps at 99+", () => {
    expect(badgeText(0)).toBe("");
    expect(badgeText(7)).toBe("7");
    expect(badgeText(100)).toBe("99+");
  });
  test("label names the unread count", () => {
    expect(bellLabel(0)).toBe("Notifications");
    expect(bellLabel(3)).toBe("Notifications, 3 unread");
  });
});

describe("groupNotifications", () => {
  test("newest first, by day in the zone, skips invalid", () => {
    const days = groupNotifications(items, "UTC");
    expect(days.map((d) => d.day)).toEqual(["2026-11-03", "2026-11-02"]);
    expect(days[0]?.items.map((x) => x.id)).toEqual(["b", "a"]);
  });
});

describe("groupNotifications time zone", () => {
  const late = n("late", "2026-11-03T23:30:00Z");
  const early = n("early", "2026-11-03T00:30:00Z");
  test("buckets by the zone's calendar day, not UTC", () => {
    // Dhaka (UTC+6): 23:30Z is already the 4th; 00:30Z is still the 3rd.
    const days = groupNotifications([late, early], "Asia/Dhaka");
    expect(days.map((d) => d.day)).toEqual(["2026-11-04", "2026-11-03"]);
    // Los Angeles (UTC-8 in November): 00:30Z is the evening of the 2nd.
    const la = groupNotifications([late, early], "America/Los_Angeles");
    expect(la.map((d) => d.day)).toEqual(["2026-11-03", "2026-11-02"]);
  });
  test("Today follows the zone", () => {
    const now = new Date("2026-11-03T23:30:00Z");
    expect(relativeDayLabel("2026-11-04", now, "Asia/Dhaka")).toBe("Today");
    expect(relativeDayLabel("2026-11-04", now, "UTC")).toBeNull();
  });
  test("startOfTomorrow is the next local midnight (DST-safe)", () => {
    expect(
      startOfTomorrow(
        new Date("2026-11-03T23:30:00Z"),
        "Asia/Dhaka",
      ).toISOString(),
    ).toBe("2026-11-04T18:00:00.000Z");
    // US fall-back day is 25 hours long.
    expect(
      startOfTomorrow(
        new Date("2026-11-01T04:30:00Z"),
        "America/New_York",
      ).toISOString(),
    ).toBe("2026-11-02T05:00:00.000Z");
  });
});

describe("reducers", () => {
  test("markRead and markAllRead do not mutate", () => {
    const one = markRead(items, "a");
    expect(one.find((x) => x.id === "a")?.read).toBe(true);
    expect(items[0]?.read).toBe(false);
    expect(unreadCount(markAllRead(items))).toBe(0);
  });
  test("snooze sets an ISO instant", () => {
    const out = snooze(items, "c", new Date("2026-11-04T00:00:00Z"));
    expect(out.find((x) => x.id === "c")?.snoozedUntil).toBe(
      "2026-11-04T00:00:00.000Z",
    );
  });
});

describe("announceNew", () => {
  const ok = visibleNotifications(items, NOW);
  test("silent on first render and when nothing is new", () => {
    expect(announceNew(null, ok)).toBeNull();
    expect(announceNew(new Set(ok.map((x) => x.id)), ok)).toBeNull();
  });
  test("names a single new item, counts several", () => {
    expect(announceNew(new Set(["b", "c"]), ok)).toBe("New notification: t-a");
    expect(announceNew(new Set(["b"]), ok)).toBe("2 new notifications");
  });
  test("read arrivals are not announced", () => {
    expect(announceNew(new Set(["a", "c"]), ok)).toBeNull();
  });
});

describe("moveIndex", () => {
  test("clamps and handles Home/End", () => {
    expect(moveIndex(0, "ArrowUp", 3)).toBe(0);
    expect(moveIndex(2, "ArrowDown", 3)).toBe(2);
    expect(moveIndex(1, "ArrowDown", 3)).toBe(2);
    expect(moveIndex(1, "Home", 3)).toBe(0);
    expect(moveIndex(1, "End", 3)).toBe(2);
    expect(moveIndex(1, "a", 3)).toBeNull();
    expect(moveIndex(0, "ArrowDown", 0)).toBeNull();
  });
});

describe("newArrivals", () => {
  const mk = (id: string, read = false) =>
    ({
      id,
      title: id,
      at: "2026-11-03T10:00:00Z",
      category: "x",
      read,
    }) as const;
  test("is empty on first render", () => {
    expect(newArrivals(null, [mk("a")])).toEqual([]);
  });
  test("returns only unseen unread items", () => {
    const items = [mk("a"), mk("b"), mk("c", true)];
    expect(newArrivals(new Set(["a"]), items).map((n) => n.id)).toEqual(["b"]);
  });
});
