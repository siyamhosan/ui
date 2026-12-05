import { describe, expect, test } from "vitest";

import { createSrcCache } from "@/registry/bases/radix/components/resolved-src-cache";

describe("srcCache", () => {
  test("resolves once per key until the TTL passes", async () => {
    let t = 0;
    let calls = 0;
    const cache = createSrcCache(() => t);
    const load = async () => `u${++calls}`;
    expect(await cache.resolve("a", load)).toBe("u1");
    expect(await cache.resolve("a", load)).toBe("u1");
    t = 5 * 60_000;
    expect(await cache.resolve("a", load)).toBe("u2");
  });
  test("failures are not cached and fresh bypasses", async () => {
    let calls = 0;
    const cache = createSrcCache(() => 0);
    await cache
      .resolve("a", async () => {
        calls++;
        throw new Error("x");
      })
      .catch(() => {});
    await Promise.resolve();
    expect(await cache.resolve("a", async () => `ok${++calls}`)).toBe("ok2");
    expect(await cache.resolve("a", async () => "new", true)).toBe("new");
  });
});
