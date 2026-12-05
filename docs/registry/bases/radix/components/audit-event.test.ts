import { describe, expect, test } from "vitest";

import {
  actionOptions,
  activeAuditFilters,
  type AuditEvent,
  clearAuditFilter,
  filterAuditEvents,
  NO_FILTERS,
} from "@/registry/bases/radix/components/audit-event-logic";

const now = new Date("2026-05-10T12:00:00Z");
const ev = (
  id: string,
  at: string,
  over: Partial<AuditEvent> = {},
): AuditEvent => ({
  id,
  at,
  actor: { id: "u1", name: "Maya Ortiz" },
  action: "registration.approved",
  target: { type: "registration", id: "REG-1" },
  severity: "info",
  ...over,
});
const events = [
  ev("1", "2026-05-10T11:30:00Z"),
  ev("2", "2026-05-09T09:00:00Z", {
    action: "team.disqualified",
    severity: "critical",
    reason: "Fake roster",
  }),
  ev("3", "2026-04-01T09:00:00Z", { actor: { id: "u2" } }),
];

describe("filterAuditEvents", () => {
  test("no filters keeps all", () => {
    expect(filterAuditEvents(events, NO_FILTERS, now)).toHaveLength(3);
  });
  test("range cuts old events", () => {
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, range: "24h" }, now).map(
        (e) => e.id,
      ),
    ).toEqual(["1"]);
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, range: "7d" }, now),
    ).toHaveLength(2);
  });
  test("query matches actor, reason and target", () => {
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, query: "maya" }, now),
    ).toHaveLength(2);
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, query: "fake" }, now),
    ).toHaveLength(1);
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, query: "u2" }, now),
    ).toHaveLength(1);
  });
  test("action and severity are exact", () => {
    expect(
      filterAuditEvents(events, { ...NO_FILTERS, severity: "critical" }, now),
    ).toHaveLength(1);
    expect(
      filterAuditEvents(
        events,
        { ...NO_FILTERS, action: "team.disqualified" },
        now,
      ),
    ).toHaveLength(1);
  });
});

describe("chips", () => {
  test("only non-default filters appear and can be cleared", () => {
    const f = { ...NO_FILTERS, severity: "critical", range: "7d" as const };
    expect(activeAuditFilters(f).map((c) => c.key)).toEqual([
      "severity",
      "range",
    ]);
    expect(clearAuditFilter(f, "severity").severity).toBe("");
    expect(clearAuditFilter(f, "range").range).toBe("all");
  });
  test("action options keep the known list and the selected action when the page is filtered", () => {
    const page = events.slice(0, 1);
    expect(
      actionOptions(page, ["a.one", "b.two"], "c.gone").map((o) => o.value),
    ).toEqual(["a.one", "b.two", "c.gone", page[0]?.action ?? ""].sort());
  });
  test("action options are distinct and sorted", () => {
    expect(actionOptions(events).map((o) => o.value)).toEqual([
      "registration.approved",
      "team.disqualified",
    ]);
  });
});
