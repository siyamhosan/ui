import { expect, test } from "vitest";

import {
  edgeState,
  pageStep,
  scrollTargetFor,
} from "@/registry/bases/radix/components/scroll-area-x-logic";

test("edge state flags the sides that can still scroll", () => {
  expect(edgeState(0, 300, 600)).toEqual({ start: false, end: true });
  expect(edgeState(150, 300, 600)).toEqual({ start: true, end: true });
  expect(edgeState(300, 300, 600)).toEqual({ start: true, end: false });
  expect(edgeState(0, 300, 300)).toEqual({ start: false, end: false });
});

test("edge state tolerates subpixel rounding", () => {
  expect(edgeState(0.4, 300, 300.6)).toEqual({ start: false, end: false });
});

test("visible item does not move the scroller", () => {
  expect(
    scrollTargetFor({
      scrollLeft: 100,
      clientWidth: 300,
      itemLeft: 160,
      itemWidth: 80,
    }),
  ).toBe(100);
});

test("item past the right edge scrolls just enough, with padding", () => {
  expect(
    scrollTargetFor({
      scrollLeft: 0,
      clientWidth: 300,
      itemLeft: 400,
      itemWidth: 100,
    }),
  ).toBe(400 + 100 + 32 - 300);
});

test("item before the left edge scrolls back, never below 0", () => {
  expect(
    scrollTargetFor({
      scrollLeft: 200,
      clientWidth: 300,
      itemLeft: 210,
      itemWidth: 60,
    }),
  ).toBe(178);
  expect(
    scrollTargetFor({
      scrollLeft: 50,
      clientWidth: 300,
      itemLeft: 10,
      itemWidth: 60,
    }),
  ).toBe(0);
});

test("page step is 3/4 of the width with a floor", () => {
  expect(pageStep(400)).toBe(300);
  expect(pageStep(40)).toBe(80);
});
