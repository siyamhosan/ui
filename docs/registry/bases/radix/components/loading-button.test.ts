import { describe, expect, test } from "vitest";

import { guardLoadingClick } from "@/registry/bases/radix/components/loading-button";

const fakeEvent = () => {
  let prevented = false;
  return {
    preventDefault() {
      prevented = true;
    },
    get prevented() {
      return prevented;
    },
  };
};

describe("guardLoadingClick", () => {
  test("while loading: cancels the click and skips onClick", () => {
    const e = fakeEvent();
    let called = false;
    guardLoadingClick(true, e, () => {
      called = true;
    });
    expect(e.prevented).toBe(true);
    expect(called).toBe(false);
  });

  test("idle: passes through without cancelling", () => {
    const e = fakeEvent();
    let called = false;
    guardLoadingClick(false, e, () => {
      called = true;
    });
    expect(e.prevented).toBe(false);
    expect(called).toBe(true);
  });
});
