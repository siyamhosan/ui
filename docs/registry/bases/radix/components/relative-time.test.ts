import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { RelativeTime } from "@/registry/bases/radix/components/relative-time";

const html = (value: string, now?: Date) =>
  renderToStaticMarkup(createElement(RelativeTime, { value, now }));

test("a future time falls back to the date, with `now` deciding what today is", () => {
  // Same day as `now` (UTC): just the time, whatever the real clock says.
  const now = new Date("2020-01-01T00:30:00Z");
  expect(html("2020-01-01T05:00:00Z", now)).toMatch(/>5:00\sAM</);
  // Not the same day as `now`: the date as well.
  expect(html("2020-01-02T05:00:00Z", now)).toMatch(/>Jan 2, 5:00\sAM</);
});

test("another year names the year; without `now` the real clock decides", () => {
  const now = new Date("2019-12-31T23:00:00Z");
  expect(html("2020-01-01T05:00:00Z", now)).toMatch(/>Jan 1, 2020, 5:00\sAM</);
  expect(html("2999-01-01T05:00:00Z")).toMatch(/>Jan 1, 2999, 5:00\sAM</);
});

test("a past time is its age", () => {
  expect(
    html("2020-01-01T00:00:00Z", new Date("2020-01-01T03:00:00Z")),
  ).toContain(">3h ago<");
});
