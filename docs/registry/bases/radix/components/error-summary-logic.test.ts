import { describe, expect, test } from "vitest";

import {
  firstFieldIssue,
  focusIssueField,
  issueCountTitle,
} from "@/registry/bases/radix/components/error-summary-logic";

describe("error summary logic", () => {
  test("first field issue skips issues without a field", () => {
    expect(
      firstFieldIssue([
        { message: "Form" },
        { message: "A", fieldId: "a" },
        { message: "B", fieldId: "b" },
      ])?.fieldId,
    ).toBe("a");
    expect(firstFieldIssue([{ message: "x" }])).toBeUndefined();
  });
  test("focusIssueField focuses the element and reports a miss", () => {
    const focused: string[] = [];
    const doc = {
      getElementById: (id: string) =>
        id === "name" ? { focus: () => focused.push(id) } : null,
    };
    expect(focusIssueField("name", doc)).toBe(true);
    expect(focusIssueField("nope", doc)).toBe(false);
    expect(focused).toEqual(["name"]);
  });
  test("title pluralises", () => {
    expect(issueCountTitle(1)).toBe("1 problem to fix");
    expect(issueCountTitle(2)).toBe("2 problems to fix");
  });
});
