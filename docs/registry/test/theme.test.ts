import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

import { styles } from "@/registry/bases/radix/styles/_registry";

const css = readFileSync(
  path.resolve(import.meta.dirname, "../bases/radix/styles/theme.css"),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

function declarations(selector: string) {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  const entries: Record<string, string> = {};
  for (const [, name = "", value = ""] of body.matchAll(
    /(--[\w-]+)\s*:\s*([\s\S]*?);/g,
  )) {
    entries[name.slice(2)] = value.replace(/\s+/g, " ").trim();
  }
  return entries;
}

it("ships the tokens theme.css defines", () => {
  const theme = styles.find((item) => item.name === "theme");
  const derived = declarations(":root,\n.dark");

  expect(theme?.cssVars).toEqual({
    theme: declarations("@theme inline"),
    light: { ...declarations(":root"), ...derived },
    dark: { ...declarations(".dark"), ...derived },
  });
});
