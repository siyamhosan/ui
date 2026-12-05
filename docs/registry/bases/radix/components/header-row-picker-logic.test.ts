import { describe, expect, test } from "vitest";

import {
  chooseHeaderRow,
  headerRowState,
} from "@/registry/bases/radix/components/header-row-picker-logic";

describe("header row picker", () => {
  const header = { headerRowIndex: 2, groupRowIndex: 1 };
  test("rows above the Header row are skipped, except a combined group row", () => {
    expect([0, 1, 2, 3].map((i) => headerRowState(i, header))).toEqual([
      "skipped",
      "group",
      "header",
      "data",
    ]);
    expect(headerRowState(1, { headerRowIndex: 2, groupRowIndex: null })).toBe(
      "skipped",
    );
  });
  test("choosing another Header row keeps combining with the row above when it can", () => {
    expect(chooseHeaderRow(header, 4)).toEqual({
      headerRowIndex: 4,
      groupRowIndex: 3,
    });
    expect(chooseHeaderRow(header, 0)).toEqual({
      headerRowIndex: 0,
      groupRowIndex: null,
    });
    expect(
      chooseHeaderRow({ headerRowIndex: 2, groupRowIndex: null }, 4),
    ).toEqual({ headerRowIndex: 4, groupRowIndex: null });
  });
});
