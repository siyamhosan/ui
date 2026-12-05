import { describe, expect, it } from "vitest";

import { workbenchColumns } from "@/registry/bases/radix/components/workbench-dialog-logic";

describe("workbenchColumns", () => {
  it("fixed rail by default", () => {
    expect(workbenchColumns({ rail: true, aside: false })).toBe(
      "lg:grid-cols-[16rem_minmax(0,1fr)]",
    );
    expect(workbenchColumns({ rail: true, aside: true })).toContain("16rem");
  });
  it("equal panels share the width", () => {
    expect(
      workbenchColumns({ rail: true, aside: false, panels: "equal" }),
    ).toBe("lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]");
    expect(workbenchColumns({ rail: true, aside: true, panels: "equal" })).toBe(
      "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]",
    );
  });
  it("main only has no template", () => {
    expect(workbenchColumns({ rail: false, aside: false })).toBe("");
    expect(
      workbenchColumns({ rail: false, aside: true, panels: "equal" }),
    ).toBe("lg:grid-cols-[minmax(0,1fr)_18rem]");
  });
});
