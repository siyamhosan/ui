import { describe, expect, test } from "vitest";

import {
  centreSquareCrop,
  clampZoom,
  cropOutputSize,
  MAX_ZOOM,
  nextQuarterTurn,
  toImageCrop,
  turnedSize,
  zoomKey,
} from "@/registry/bases/radix/components/image-crop-logic";

describe("image crop", () => {
  test("rendered size: at most maxEdge on the longer side, never scaled up", () => {
    expect(cropOutputSize({ width: 2400, height: 2400 }, 512)).toEqual({
      width: 512,
      height: 512,
    });
    // A crop smaller than the limit keeps its own pixels.
    expect(cropOutputSize({ width: 300, height: 300 }, 512)).toEqual({
      width: 300,
      height: 300,
    });
    expect(cropOutputSize({ width: 512, height: 512 }, 512)).toEqual({
      width: 512,
      height: 512,
    });
    // A wide crop (a banner) keeps its shape.
    expect(cropOutputSize({ width: 1600, height: 900 }, 512)).toEqual({
      width: 512,
      height: 288,
    });
    expect(cropOutputSize({ width: 1, height: 1 }, 512)).toEqual({
      width: 1,
      height: 1,
    });
  });

  test("no crop keeps the centre square, like the server", () => {
    expect(centreSquareCrop({ width: 1200, height: 800 })).toEqual({
      x: 200,
      y: 0,
      width: 800,
      height: 800,
      rotation: 0,
    });
    expect(centreSquareCrop({ width: 301, height: 600 })).toMatchObject({
      x: 0,
      y: 149,
      width: 301,
    });
    expect(turnedSize({ width: 1200, height: 800 }, 90)).toEqual({
      width: 800,
      height: 1200,
    });
    expect(turnedSize({ width: 1200, height: 800 }, 180)).toEqual({
      width: 1200,
      height: 800,
    });
  });

  test("rounds the area to whole pixels inside the picture", () => {
    const size = { width: 800, height: 500 };
    expect(
      toImageCrop({ x: 300.6, y: -0.4, width: 500.2, height: 500.4 }, size, 0),
    ).toEqual({ x: 300, y: 0, width: 500, height: 500, rotation: 0 });
    // Rounding a pixel past the edge is pulled back in.
    expect(
      toImageCrop({ x: 120.5, y: 0, width: 380.4, height: 380 }, size, 0),
    ).toMatchObject({ x: 121, width: 380 });
    expect(
      toImageCrop({ x: 420, y: 0, width: 381, height: 381 }, size, 0).x,
    ).toBe(419);
  });

  test("a quarter turn swaps the picture's sides", () => {
    const size = { width: 800, height: 500 };
    expect(
      toImageCrop({ x: 0, y: 300, width: 500, height: 500 }, size, 90),
    ).toEqual({ x: 0, y: 300, width: 500, height: 500, rotation: 90 });
    expect(
      toImageCrop({ x: 10, y: 400, width: 500, height: 500 }, size, 270),
    ).toMatchObject({ x: 0, y: 300 });
  });

  test("square keeps the shorter side; a free crop keeps both", () => {
    const size = { width: 800, height: 500 };
    expect(
      toImageCrop({ x: 0, y: 0, width: 401, height: 400 }, size, 0),
    ).toMatchObject({ width: 400, height: 400 });
    expect(
      toImageCrop({ x: 0, y: 0, width: 640, height: 360 }, size, 0, false),
    ).toMatchObject({ width: 640, height: 360 });
  });

  test("zoom, turns and keys", () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(nextQuarterTurn(0)).toBe(90);
    expect(nextQuarterTurn(270)).toBe(0);
    expect(zoomKey("+")).toBe(1);
    expect(zoomKey("=")).toBe(1);
    expect(zoomKey("-")).toBe(-1);
    expect(zoomKey("ArrowUp")).toBeNull();
  });
});
