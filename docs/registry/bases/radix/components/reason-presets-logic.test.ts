import { describe, expect, test } from "vitest";

import {
  isPresetOn,
  type ReasonPreset,
  togglePreset,
} from "@/registry/bases/radix/components/reason-presets-logic";

const id: ReasonPreset = {
  id: "id",
  label: "ID card",
  text: "ID is not valid.",
};
const photo: ReasonPreset = {
  id: "photo",
  label: "Photos",
  text: "Photos are blurry.",
};

describe("reason presets", () => {
  test("ticking into an empty reason gives just that line", () => {
    expect(togglePreset("", id)).toBe("ID is not valid.");
  });

  test("each ticked reason is its own line, after what the reviewer typed", () => {
    let text = togglePreset("", id);
    text = togglePreset(text, photo);
    expect(text).toBe("ID is not valid.\nPhotos are blurry.");
    expect(togglePreset("Hello  \n", id)).toBe("Hello\nID is not valid.");
  });

  test("unticking removes its unchanged line and keeps the rest", () => {
    expect(
      togglePreset("Hello\nID is not valid.\nPhotos are blurry.", id),
    ).toBe("Hello\nPhotos are blurry.");
    expect(togglePreset("ID is not valid.\nPhotos are blurry.", id)).toBe(
      "Photos are blurry.",
    );
    expect(togglePreset("Photos are blurry.\nID is not valid.", id)).toBe(
      "Photos are blurry.",
    );
    expect(togglePreset("ID is not valid.", id)).toBe("");
  });

  test("an edited line is no longer the preset: it stays and the chip is off", () => {
    const text = "ID is not valid. Upload the front side.";
    expect(isPresetOn(text, id)).toBe(false);
    expect(togglePreset(text, id)).toBe(
      "ID is not valid. Upload the front side.\nID is not valid.",
    );
  });

  test("on follows the text", () => {
    expect(isPresetOn("x\n ID is not valid. ", id)).toBe(true);
    expect(isPresetOn("", id)).toBe(false);
  });
});
