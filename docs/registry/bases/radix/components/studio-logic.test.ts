import { expect, test } from "vitest";

import {
  canStepStudioZoom,
  stepStudioZoom,
  stepZoom,
  toolPressed,
  zoomLabel,
} from "@/registry/bases/radix/components/studio-logic";

test("stepZoom moves between steps and clamps", () => {
  expect(stepZoom(100, 1)).toBe(150);
  expect(stepZoom(100, -1)).toBe(75);
  expect(stepZoom(120, -1)).toBe(100);
  expect(stepZoom(300, 1)).toBe(300);
  expect(stepZoom(25, -1)).toBe(25);
});

test("fit zoom", () => {
  expect(zoomLabel("fit")).toBe("Fit");
  expect(zoomLabel(75)).toBe("75%");
  expect(stepStudioZoom("fit", 1)).toBe(150);
  expect(stepStudioZoom("fit", -1)).toBe(75);
  expect(stepStudioZoom(50, 1)).toBe(75);
  expect(canStepStudioZoom("fit", 1)).toBe(true);
  expect(canStepStudioZoom(300, 1)).toBe(false);
});

test("one-shot tools do not announce as toggles", () => {
  expect(toolPressed(false, true)).toBeUndefined();
  expect(toolPressed(false, undefined)).toBeUndefined();
  expect(toolPressed(true, true)).toBe(true);
  expect(toolPressed(undefined, undefined)).toBe(false);
  expect(toolPressed(undefined, true)).toBe(true);
});
