import { describe, expect, test } from "vitest";

import {
  notifyMemberNavigate,
  removeCopy,
} from "@/registry/bases/radix/components/membership-editor-logic";

const m = { name: "Ana" };

describe("removeCopy", () => {
  test("defaults", () => {
    const c = removeCopy(m, "player");
    expect(c.title).toBe("Remove Ana?");
    expect(c.confirmLabel).toBe("Remove");
    expect(c.successTitle).toBe("Player removed");
  });
  test("overrides may be strings or functions of the member", () => {
    const c = removeCopy(m, "player", {
      title: (x) => `Drop ${x.name} from the roster?`,
      description: "Their registration stays.",
      confirmLabel: "Drop",
    });
    expect(c.title).toBe("Drop Ana from the roster?");
    expect(c.description).toBe("Their registration stays.");
    expect(c.confirmLabel).toBe("Drop");
  });
  test("no member yet falls back to the noun", () => {
    expect(removeCopy(undefined, "team").title).toBe("Remove team?");
  });
});

describe("notifyMemberNavigate", () => {
  test("hands the event over so a dirty page can prevent the navigation", () => {
    let prevented = false;
    const event = { preventDefault: () => (prevented = true) };
    const seen: string[] = [];
    const handled = notifyMemberNavigate(
      (member: { name: string }, e) => {
        seen.push(member.name);
        e.preventDefault();
      },
      m,
      event,
      true,
    );
    expect(handled).toBe(true);
    expect(seen).toEqual(["Ana"]);
    expect(prevented).toBe(true);
  });
  test("ignores clicks off the link and a missing handler", () => {
    const event = { preventDefault() {} };
    expect(notifyMemberNavigate(() => {}, m, event, false)).toBe(false);
    expect(notifyMemberNavigate(undefined, m, event, true)).toBe(false);
  });
});
