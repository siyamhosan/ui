import { expect, test } from "vitest";

import {
  countByStatus,
  filterReceipts,
  type Receipt,
  receiptLines,
} from "@/registry/bases/radix/components/receipt-list-logic";

const items: Receipt[] = [
  { id: "1", recipient: "Ann", status: "delivered" },
  { id: "2", recipient: "Bob", detail: "mailbox full", status: "bounced" },
  { id: "3", recipient: "Cy", status: "delivered" },
];

test("counts", () => {
  expect(countByStatus(items).delivered).toBe(2);
  expect(countByStatus([]).failed).toBe(0);
});

test("filters by status and query", () => {
  expect(filterReceipts(items, "delivered", "").map((i) => i.id)).toEqual([
    "1",
    "3",
  ]);
  expect(filterReceipts(items, "all", "FULL").map((i) => i.id)).toEqual(["2"]);
  expect(filterReceipts(items, "bounced", "ann")).toEqual([]);
});

test("a queued summary row has no recipient (E-28)", () => {
  const summary: Receipt = {
    id: "s",
    detail: "12 queued emails created",
    status: "queued",
  };
  expect(receiptLines(summary)).toEqual({ main: "12 queued emails created" });
  expect(receiptLines(items[1] as Receipt)).toEqual({
    main: "Bob",
    sub: "mailbox full",
  });
  expect(countByStatus([summary, ...items]).queued).toBe(1);
  expect(filterReceipts([summary], "queued", "emails").length).toBe(1);
  expect(filterReceipts([summary], "all", "nobody").length).toBe(0);
});
