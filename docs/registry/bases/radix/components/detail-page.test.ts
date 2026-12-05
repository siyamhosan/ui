import { describe, expect, test } from "vitest";

import { detailPageState } from "@/registry/bases/radix/components/detail-page-logic";

describe("detailPageState", () => {
  test("precedence", () => {
    expect(
      detailPageState({ notFound: true, loading: true, hasData: false }),
    ).toBe("not-found");
    expect(detailPageState({ loading: true, hasData: false })).toBe("loading");
    expect(detailPageState({ error: "x", hasData: false })).toBe("error");
  });
  test("stale data stays ready", () => {
    expect(detailPageState({ error: "x", hasData: true })).toBe("ready");
    expect(detailPageState({ loading: true, hasData: true })).toBe("ready");
    expect(detailPageState({ hasData: true })).toBe("ready");
  });
});
