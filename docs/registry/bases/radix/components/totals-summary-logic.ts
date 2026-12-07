import type { ReactNode } from "react";

import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

import { sumMinor } from "@/registry/bases/radix/lib/money-core";

export type TotalsKind =
  | "line"
  | "discount"
  | "total"
  | "paid"
  | "refunded"
  | "due"
  | "info";

export type TotalsLine = {
  key: string;
  label: ReactNode;
  /** Integer minor units; `null` shows as unavailable. */
  value: number | null;
  kind?: TotalsKind;
  /** Smaller text under the label, e.g. "VAT 20%". */
  sublabel?: ReactNode;
  /** Explanation shown in a tooltip beside the label. */
  hint?: ReactNode;
  tone?: StatusTone;
  hidden?: boolean;
  hideWhenZero?: boolean;
};

const kindOf = (line: TotalsLine): TotalsKind => line.kind ?? "line";

/** Discounts and payments are stored as positive amounts but shown as negative; the sign you pass is ignored. */
export function signedValue(line: TotalsLine): number | null {
  if (line.value === null) return null;
  const abs = Math.abs(line.value);
  switch (kindOf(line)) {
    case "discount":
    case "paid":
      return abs === 0 ? 0 : -abs;
    case "refunded":
      return abs;
    default:
      return line.value;
  }
}

/** Sum of `line` entries minus `discount` entries; `info` and settlement kinds never count. */
export function computeTotal(lines: readonly TotalsLine[]): number {
  const parts: number[] = [];
  for (const line of lines) {
    if (line.value === null) continue;
    const kind = kindOf(line);
    if (kind === "line") parts.push(line.value);
    else if (kind === "discount") parts.push(-Math.abs(line.value));
  }
  return sumMinor(parts);
}

/** Amount still owed; negative when the customer overpaid. Refunds add back. */
export function computeDue(total: number, paid: number, refunded = 0): number {
  return sumMinor([total, -Math.abs(paid), Math.abs(refunded)]);
}

export type DueState = "due" | "settled" | "credit";

export function dueState(due: number): DueState {
  if (due > 0) return "due";
  return due < 0 ? "credit" : "settled";
}

export function visibleLines(lines: readonly TotalsLine[]): TotalsLine[] {
  return lines.filter((l) => !l.hidden && !(l.hideWhenZero && l.value === 0));
}

export type TotalsGroups = {
  lines: TotalsLine[];
  total: TotalsLine[];
  settlements: TotalsLine[];
};

export function groupLines(lines: readonly TotalsLine[]): TotalsGroups {
  const groups: TotalsGroups = { lines: [], total: [], settlements: [] };
  for (const line of lines) {
    const kind = kindOf(line);
    if (kind === "total") groups.total.push(line);
    else if (kind === "paid" || kind === "refunded" || kind === "due") {
      groups.settlements.push(line);
    } else groups.lines.push(line);
  }
  return groups;
}
