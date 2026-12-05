import { describe, expect, test } from "vitest";

import {
  manageBlockReason,
  partitionMembers,
} from "@/registry/bases/radix/components/member-list-logic";

const all = [
  { id: "a", role: "owner", status: "active" as const },
  { id: "b", role: "member", status: "active" as const },
  { id: "c", role: "member", status: "invited" as const },
  { id: "d", role: "member", status: "disabled" as const },
];

describe("partitionMembers", () => {
  test("splits invitations from members", () => {
    const p = partitionMembers(all);
    expect(p.members.map((m) => m.id)).toEqual(["a", "b", "d"]);
    expect(p.invitations.map((m) => m.id)).toEqual(["c"]);
  });
});

describe("manageBlockReason", () => {
  const opts = { meId: "b", canManage: true };
  test("viewer without permission", () => {
    expect(manageBlockReason(all[1]!, all, { canManage: false })).toContain(
      "permission",
    );
  });
  test("self", () => {
    expect(manageBlockReason(all[1]!, all, opts)).toContain("own access");
  });
  test("last owner", () => {
    expect(manageBlockReason(all[0]!, all, opts)).toContain(
      "At least one owner",
    );
  });
  test("two owners are fine", () => {
    const two = [...all, { id: "e", role: "owner", status: "active" as const }];
    expect(manageBlockReason(two[0]!, two, opts)).toBeNull();
  });
  test("ordinary member", () => {
    expect(manageBlockReason(all[3]!, all, opts)).toBeNull();
  });
});
