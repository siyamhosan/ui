import { describe, expect, test } from "vitest";

import {
  checkJson,
  jsonErrorText,
  reformatJson,
} from "@/registry/bases/radix/components/json-field-logic";

describe("json-field-logic", () => {
  test("valid and blank", () => {
    expect(checkJson('{"a":1}').ok).toBe(true);
    expect(checkJson("  ")).toEqual({
      ok: true,
      value: undefined,
      empty: true,
    });
    expect(checkJson("", true).ok).toBe(false);
  });
  test("invalid reports a location", () => {
    const c = checkJson('{\n  "a": 1,\n  oops\n}');
    expect(c.ok).toBe(false);
    expect(jsonErrorText(c)).toMatch(/^Line \d+, column \d+:/);
  });
  test("reformat pretty and minified", () => {
    expect(reformatJson('{"a":[1,2]}')).toBe(
      '{\n  "a": [\n    1,\n    2\n  ]\n}',
    );
    expect(reformatJson('{ "a": 1 }', 0)).toBe('{"a":1}');
    expect(reformatJson("nope")).toBeNull();
  });
  test("integers above 2^53 survive Format and Minify", () => {
    const big = '{"id": 9007199254740993, "n": 12345678901234567890}';
    expect(reformatJson(big)).toBe(
      '{\n  "id": 9007199254740993,\n  "n": 12345678901234567890\n}',
    );
    expect(reformatJson(big, 0)).toBe(
      '{"id":9007199254740993,"n":12345678901234567890}',
    );
  });
  test("number and string tokens are kept verbatim", () => {
    expect(reformatJson('[1.0, 1e5, -0, "a\\"b, c: {"]', 0)).toBe(
      '[1.0,1e5,-0,"a\\"b, c: {"]',
    );
  });
  test("empty containers, nesting and duplicate keys", () => {
    expect(reformatJson('{"a":{},"b":[],"a":[ {"x":null} ]}')).toBe(
      '{\n  "a": {},\n  "b": [],\n  "a": [\n    {\n      "x": null\n    }\n  ]\n}',
    );
  });
  test("formatting is stable and round-trips through parse", () => {
    const src = '{"a":[1,{"b":"x"}],"c":true}';
    const pretty = reformatJson(src) as string;
    expect(reformatJson(pretty)).toBe(pretty);
    expect(JSON.parse(pretty)).toEqual(JSON.parse(src));
    expect(reformatJson(pretty, 0)).toBe(src);
  });
});
