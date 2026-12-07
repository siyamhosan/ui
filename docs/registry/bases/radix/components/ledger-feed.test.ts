import { describe, expect, it } from "vitest";

import {
  checkBalances,
  daySubtotal,
  filterEntries,
  formatUnits,
  groupLedger,
  kindCounts,
  type LedgerEntry,
  mergePages,
  sortEntries,
  statusText,
} from "@/registry/bases/radix/components/ledger-feed-logic";

const e = (
  id: string,
  at: string | undefined,
  amount: number,
  extra: Partial<LedgerEntry> = {},
): LedgerEntry => ({
  id,
  at,
  title: id,
  kind: amount > 0 ? "credit" : "debit",
  amount,
  currency: "USD",
  ...extra,
});

const now = new Date("2026-11-05T12:00:00Z");

describe("sortEntries", () => {
  it("sorts newest first, ties by id descending, undated last", () => {
    const out = sortEntries([
      e("a", "2026-11-05T10:00:00Z", 1),
      e("u", undefined, 1),
      e("c", "2026-11-05T10:00:00Z", 1),
      e("b", "2026-11-05T11:00:00Z", 1),
    ]);
    expect(out.map((x) => x.id)).toEqual(["b", "c", "a", "u"]);
  });
});

describe("groupLedger", () => {
  it("groups by day with relative labels", () => {
    const days = groupLedger(
      [
        e("1", "2026-11-05T09:00:00Z", 100),
        e("2", "2026-11-04T09:00:00Z", -50),
        e("3", "2026-11-03T09:00:00Z", 20),
        e("4", "2025-02-03T09:00:00Z", 20),
      ],
      { now },
    );
    expect(days.map((d) => d.label)).toEqual([
      "Today",
      "Yesterday",
      "Tue, Nov 3",
      "Mon, Feb 3, 2025",
    ]);
  });

  it("respects the time zone at day boundaries", () => {
    const entry = e("1", "2026-11-04T23:30:00Z", 100);
    expect(groupLedger([entry], { now, timeZone: "UTC" })[0]?.day).toBe(
      "2026-11-04",
    );
    expect(groupLedger([entry], { now, timeZone: "Asia/Dhaka" })[0]?.day).toBe(
      "2026-11-05",
    );
  });

  it("puts undated entries in a last group", () => {
    const days = groupLedger(
      [e("1", undefined, 1), e("2", "2026-11-05T09:00:00Z", 1)],
      { now },
    );
    expect(days.map((d) => d.label)).toEqual(["Today", "Undated"]);
  });

  it("adds a subtotal to each day", () => {
    const [day] = groupLedger(
      [
        e("1", "2026-11-05T09:00:00Z", 1000),
        e("2", "2026-11-05T08:00:00Z", -250),
      ],
      { now },
    );
    expect(day?.subtotal).toEqual([
      { currency: "USD", unit: undefined, total: 750 },
    ]);
  });
});

describe("daySubtotal", () => {
  it("leaves out unsettled entries", () => {
    const out = daySubtotal([
      e("1", undefined, 1000),
      e("2", undefined, 500, { status: "pending" }),
      e("3", undefined, 700, { status: "failed" }),
      e("4", undefined, 900, { status: "reversed" }),
    ]);
    expect(out[0]?.total).toBe(1000);
  });

  it("keeps currencies and units apart", () => {
    const out = daySubtotal([
      e("1", undefined, 1000),
      e("2", undefined, 500, { currency: "EUR" }),
      e("3", undefined, 4, { currency: undefined, unit: "pcs" }),
    ]);
    expect(out).toHaveLength(3);
  });
});

describe("filterEntries and kindCounts", () => {
  const list = [
    e("1", undefined, 5),
    e("2", undefined, -5),
    e("3", undefined, 7),
  ];

  it("filters by kind", () => {
    expect(filterEntries(list, "all")).toHaveLength(3);
    expect(filterEntries(list, "debit").map((x) => x.id)).toEqual(["2"]);
    expect(filterEntries(list, "nope")).toEqual([]);
  });

  it("counts kinds", () => {
    expect(kindCounts(list)).toEqual({ all: 3, credit: 2, debit: 1 });
  });
});

describe("mergePages", () => {
  it("appends new ids and keeps order", () => {
    const a = [e("1", undefined, 1), e("2", undefined, 1)];
    const b = [
      e("2", undefined, 9),
      e("3", undefined, 1),
      e("3", undefined, 1),
    ];
    expect(mergePages(a, b).map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(mergePages(a, b)[1]?.amount).toBe(1);
  });
});

describe("checkBalances", () => {
  it("passes a consistent run", () => {
    expect(
      checkBalances([
        e("3", "2026-11-05T12:00:00Z", -200, { balanceAfter: 800 }),
        e("2", "2026-11-05T11:00:00Z", 500, { balanceAfter: 1000 }),
        e("1", "2026-11-05T10:00:00Z", 500, { balanceAfter: 500 }),
      ]),
    ).toEqual([]);
  });

  it("flags an entry that does not follow from the older one", () => {
    expect(
      checkBalances([
        e("2", "2026-11-05T11:00:00Z", 500, { balanceAfter: 1200 }),
        e("1", "2026-11-05T10:00:00Z", 500, { balanceAfter: 500 }),
      ]),
    ).toEqual(["2"]);
  });

  it("skips entries without a balance", () => {
    expect(
      checkBalances([
        e("2", "2026-11-05T11:00:00Z", 500),
        e("1", "2026-11-05T10:00:00Z", 500, { balanceAfter: 500 }),
      ]),
    ).toEqual([]);
  });
});

describe("statusText and formatUnits", () => {
  it("describes statuses", () => {
    expect(statusText(e("1", undefined, 1))).toBe("");
    expect(statusText(e("1", undefined, 1, { status: "reversed" }))).toBe(
      "Reversed",
    );
  });

  it("formats unit quantities with a sign", () => {
    expect(formatUnits(12, { unit: "pcs", locale: "en-US" }).text).toBe(
      "+12 pcs",
    );
    expect(formatUnits(-1200, { locale: "en-US" }).srText).toBe("minus 1,200");
    expect(formatUnits(5, { locale: "en-US", signed: false }).text).toBe("5");
  });
});
