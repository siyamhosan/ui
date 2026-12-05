import { describe, expect, test } from "vitest";

import {
  avatarHue,
  avatarSource,
  initials,
  splitOverflow,
  stackLabel,
} from "@/registry/bases/radix/components/entity-avatar-logic";

describe("initials", () => {
  test("two words", () => expect(initials("Alpha FC")).toBe("AF"));
  test("one word", () => expect(initials("madonna")).toBe("M"));
  test("extra words ignored", () =>
    expect(initials("Real Madrid CF")).toBe("RM"));
  test("separators and symbols", () => {
    expect(initials("  night_owl-99 ")).toBe("NO");
    expect(initials("***")).toBe("?");
  });
  test("empty", () => expect(initials("")).toBe("?"));
  test("non-latin", () => expect(initials("Éva Ñandú")).toBe("ÉÑ"));
});

describe("splitOverflow", () => {
  test("splits", () =>
    expect(splitOverflow([1, 2, 3, 4], 3)).toEqual({
      shown: [1, 2, 3],
      hidden: 1,
    }));
  test("under max", () =>
    expect(splitOverflow([1], 3)).toEqual({ shown: [1], hidden: 0 }));
  test("zero max", () =>
    expect(splitOverflow([1, 2], 0)).toEqual({ shown: [], hidden: 2 }));
});

describe("stackLabel", () => {
  test("all shown", () =>
    expect(stackLabel(["Ana", "Ben"], 4)).toBe("Ana, Ben"));
  test("overflow", () =>
    expect(stackLabel(["Ana", "Ben", "Cy", "Di"], 2)).toBe(
      "Ana, Ben and 2 more",
    ));
  test("none shown", () => expect(stackLabel(["Ana"], 0)).toBe("1 more"));
  test("empty", () => expect(stackLabel([], 3)).toBe(""));
});

describe("avatarHue", () => {
  test("same name, same hue, ignoring case and outer spaces", () => {
    expect(avatarHue("Solar Harbor")).toBe(avatarHue("  solar harbor "));
  });
  test("spreads different names over several hues", () => {
    const names = [
      "Solar Harbor",
      "Midnight Harbor",
      "Iron Syndicate",
      "Ember Titans",
      "Ember Raiders",
      "Static Orchard",
      "Static Circuit",
      "Feral Falcons",
    ];
    expect(new Set(names.map(avatarHue)).size).toBeGreaterThanOrEqual(4);
  });
  test("always a valid hue", () => {
    for (const n of ["", "?", "日本", "a"]) {
      const h = avatarHue(n);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(360);
    }
  });
});

describe("avatarSource", () => {
  const image = {
    src: "https://cdn.test/logo.png",
    thumb: "https://cdn.test/t.webp",
  };
  test("the thumbnail first, the original when it fails, then initials", () => {
    expect(avatarSource(image, new Set())).toBe(image.thumb);
    expect(avatarSource(image, new Set([image.thumb]))).toBe(image.src);
    expect(avatarSource(image, new Set([image.thumb, image.src]))).toBeNull();
  });
  test("no thumbnail yet: the original", () => {
    expect(avatarSource({ src: image.src, thumb: null }, new Set())).toBe(
      image.src,
    );
    expect(avatarSource({ src: null, thumb: null }, new Set())).toBeNull();
  });
});
