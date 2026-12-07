import { describe, expect, it } from "vitest";

import {
  computeDue,
  computeTotal,
  dueState,
  groupLines,
  signedValue,
  type TotalsLine,
  visibleLines,
} from "@/registry/bases/radix/components/totals-summary-logic";

const line = (
  key: string,
  value: number | null,
  extra: Partial<TotalsLine> = {},
): TotalsLine => ({
  key,
  label: key,
  value,
  ...extra,
});

describe("computeTotal", () => {
  it("adds lines and subtracts discounts whatever their sign", () => {
    const base = [line("a", 125000), line("tax", 9000), line("ship", 1500)];
    expect(
      computeTotal([...base, line("d", 12500, { kind: "discount" })]),
    ).toBe(123000);
    expect(
      computeTotal([...base, line("d", -12500, { kind: "discount" })]),
    ).toBe(123000);
  });

  it("ignores info, settlements, totals and nulls", () => {
    expect(
      computeTotal([
        line("a", 1000),
        line("i", 999, { kind: "info" }),
        line("p", 500, { kind: "paid" }),
        line("t", 1000, { kind: "total" }),
        line("n", null),
      ]),
    ).toBe(1000);
  });

  it("returns 0 for no lines and guards overflow", () => {
    expect(computeTotal([])).toBe(0);
    expect(() =>
      computeTotal([line("a", Number.MAX_SAFE_INTEGER), line("b", 1)]),
    ).toThrow(RangeError);
  });
});

describe("computeDue", () => {
  it("subtracts payments", () => {
    expect(computeDue(10000, 4000, 0)).toBe(6000);
  });

  it("goes negative when overpaid", () => {
    expect(computeDue(10000, 12000, 0)).toBe(-2000);
  });

  it("adds refunds back", () => {
    expect(computeDue(10000, 12000, 2000)).toBe(0);
    expect(computeDue(10000, 10000)).toBe(0);
  });
});

describe("dueState", () => {
  it("names the state", () => {
    expect(dueState(100)).toBe("due");
    expect(dueState(0)).toBe("settled");
    expect(dueState(-100)).toBe("credit");
  });
});

describe("signedValue", () => {
  it("shows discounts and payments as negative", () => {
    expect(signedValue(line("d", 500, { kind: "discount" }))).toBe(-500);
    expect(signedValue(line("d", -500, { kind: "discount" }))).toBe(-500);
    expect(signedValue(line("p", 500, { kind: "paid" }))).toBe(-500);
  });

  it("keeps other values as given", () => {
    expect(signedValue(line("a", 500))).toBe(500);
    expect(signedValue(line("r", -500, { kind: "refunded" }))).toBe(500);
    expect(signedValue(line("n", null))).toBeNull();
    expect(Object.is(signedValue(line("z", 0, { kind: "discount" })), 0)).toBe(
      true,
    );
  });
});

describe("visibleLines", () => {
  it("drops hidden lines and zero lines that ask to be hidden", () => {
    const out = visibleLines([
      line("a", 100),
      line("b", 0, { hideWhenZero: true }),
      line("c", 0),
      line("d", 5, { hidden: true }),
    ]);
    expect(out.map((l) => l.key)).toEqual(["a", "c"]);
  });
});

describe("groupLines", () => {
  it("splits lines, total and settlements in order", () => {
    const g = groupLines([
      line("a", 1),
      line("t", 1, { kind: "total" }),
      line("d", 1, { kind: "discount" }),
      line("p", 1, { kind: "paid" }),
      line("due", 0, { kind: "due" }),
      line("i", 1, { kind: "info" }),
    ]);
    expect(g.lines.map((l) => l.key)).toEqual(["a", "d", "i"]);
    expect(g.total.map((l) => l.key)).toEqual(["t"]);
    expect(g.settlements.map((l) => l.key)).toEqual(["p", "due"]);
  });
});
