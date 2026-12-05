export type ReasonPreset = {
  id: string;
  /** Short chip text, e.g. "ID card". */
  label: string;
  /** The line added to the reason, word for word. */
  text: string;
};

const lines = (text: string) => text.split("\n");

export function isPresetOn(text: string, preset: ReasonPreset): boolean {
  return lines(text).some((line) => line.trim() === preset.text);
}

// Unticking removes the line only while it is unchanged, so edits are kept.
export function togglePreset(text: string, preset: ReasonPreset): string {
  if (!isPresetOn(text, preset)) {
    const body = text.replace(/\s+$/, "");
    return body ? `${body}\n${preset.text}` : preset.text;
  }
  return lines(text)
    .filter((line) => line.trim() !== preset.text)
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
}
