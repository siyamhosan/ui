import { describe, expect, test } from "vitest";

import {
  isPresetOn,
  type TextPreset,
  togglePreset,
} from "@/registry/bases/radix/components/text-presets-logic";

const thanks: TextPreset = {
  id: "thanks",
  label: "Thanks",
  text: "Thanks for reaching out.",
};
const followUp: TextPreset = {
  id: "follow-up",
  label: "Follow up",
  text: "I will follow up soon.",
};

describe("text presets", () => {
  test("ticking into an empty value gives just that line", () => {
    expect(togglePreset("", thanks)).toBe("Thanks for reaching out.");
  });

  test("each ticked preset is its own line, after what the user typed", () => {
    let text = togglePreset("", thanks);
    text = togglePreset(text, followUp);
    expect(text).toBe("Thanks for reaching out.\nI will follow up soon.");
    expect(togglePreset("Hello  \n", thanks)).toBe(
      "Hello\nThanks for reaching out.",
    );
  });

  test("unticking removes its unchanged line and keeps the rest", () => {
    expect(
      togglePreset(
        "Hello\nThanks for reaching out.\nI will follow up soon.",
        thanks,
      ),
    ).toBe("Hello\nI will follow up soon.");
    expect(
      togglePreset("Thanks for reaching out.\nI will follow up soon.", thanks),
    ).toBe("I will follow up soon.");
    expect(
      togglePreset("I will follow up soon.\nThanks for reaching out.", thanks),
    ).toBe("I will follow up soon.");
    expect(togglePreset("Thanks for reaching out.", thanks)).toBe("");
  });

  test("an edited line is no longer the preset: it stays and the chip is off", () => {
    const text = "Thanks for reaching out. Add more detail.";
    expect(isPresetOn(text, thanks)).toBe(false);
    expect(togglePreset(text, thanks)).toBe(
      "Thanks for reaching out. Add more detail.\nThanks for reaching out.",
    );
  });

  test("on follows the text", () => {
    expect(isPresetOn("x\n Thanks for reaching out. ", thanks)).toBe(true);
    expect(isPresetOn("", thanks)).toBe(false);
  });
});
