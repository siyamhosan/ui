import { expect, test } from "vitest";

import {
  clientToDesign,
  percentOf,
  scaleForPercent,
  shouldStartPan,
  zoomKey,
  zoomKeyAction,
} from "@/registry/bases/radix/components/canvas-viewport-logic";

test("percent and scale for a 1920 design fitted into 960px (literal values)", () => {
  // fit scale 1 shows the 1920 design at 50% of its natural size; 100% needs scale 2.
  expect(percentOf(1, 960, 1920)).toBe(50);
  expect(scaleForPercent(100, 960, 1920)).toBe(2);
  expect(scaleForPercent(75, 960, 1920)).toBe(1.5);
  expect(percentOf(0.5, 960, 1920)).toBe(25);
  expect(percentOf(1, 0, 1920)).toBe(100);
});
test("zoomKey", () => {
  expect(zoomKey("=")).toBe("in");
  expect(zoomKey("-")).toBe("out");
  expect(zoomKey("0")).toBe("fit");
  expect(zoomKey("a")).toBeNull();
});

const base = {
  button: 0,
  onBackground: true,
  spaceHeld: false,
  gestureActive: false,
};
test("background mode never captures a press that starts on a layer", () => {
  expect(shouldStartPan({ ...base, mode: "background" })).toBe(true);
  expect(
    shouldStartPan({ ...base, mode: "background", onBackground: false }),
  ).toBe(false);
  expect(shouldStartPan({ ...base, mode: "background", button: 2 })).toBe(
    false,
  );
});
test("a second finger joins a pan in progress even over a layer", () => {
  expect(
    shouldStartPan({
      ...base,
      mode: "background",
      onBackground: false,
      gestureActive: true,
    }),
  ).toBe(true);
});
test("space and middle modes", () => {
  expect(shouldStartPan({ ...base, mode: "space" })).toBe(false);
  expect(shouldStartPan({ ...base, mode: "space", spaceHeld: true })).toBe(
    true,
  );
  expect(shouldStartPan({ ...base, mode: "middle" })).toBe(false);
  expect(shouldStartPan({ ...base, mode: "middle", button: 1 })).toBe(true);
  expect(shouldStartPan({ ...base, mode: "any", onBackground: false })).toBe(
    true,
  );
});
test("clientToDesign inverts the artboard transform", () => {
  const stage = { left: 100, top: 50, width: 800, height: 450 };
  const design = { w: 1600, h: 900 };
  // fit 0.5, no pan: stage centre is the design centre.
  expect(
    clientToDesign(
      { clientX: 500, clientY: 275 },
      stage,
      { x: 0, y: 0, scale: 1 },
      0.5,
      design,
    ),
  ).toEqual({ x: 800, y: 450 });
  // top-left corner of the artboard.
  expect(
    clientToDesign(
      { clientX: 100, clientY: 50 },
      stage,
      { x: 0, y: 0, scale: 1 },
      0.5,
      design,
    ),
  ).toEqual({ x: 0, y: 0 });
  // zoomed 2x and panned 40px right: centre moves with the pan.
  expect(
    clientToDesign(
      { clientX: 540, clientY: 275 },
      stage,
      { x: 40, y: 0, scale: 2 },
      0.5,
      design,
    ),
  ).toEqual({ x: 800, y: 450 });
});

const k = (key: string, mods: object = {}) => ({
  key,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  ...mods,
});
test("zoomKeyAction ignores keys typed into a text field inside the artboard", () => {
  expect(zoomKeyAction(k("-"), true)).toBeNull();
  expect(zoomKeyAction(k("1"), true)).toBeNull();
});
test("zoomKeyAction maps plain keys and ignores modified ones", () => {
  expect(zoomKeyAction(k("1"), false)).toBe("actual");
  expect(zoomKeyAction(k("0"), false)).toBe("fit");
  expect(zoomKeyAction(k("="), false)).toBe("in");
  expect(zoomKeyAction(k("-", { ctrlKey: true }), false)).toBeNull();
  expect(zoomKeyAction(k("1", { metaKey: true }), false)).toBeNull();
});
