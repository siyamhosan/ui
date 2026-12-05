/** Where a paste is listened for: the dropzone itself, its form, or the whole window. */
export type PasteScope = "self" | "form" | "window";

export function pasteTarget<T>(
  scope: PasteScope,
  self: T,
  form: T | null,
): T | "window" {
  if (scope === "window") return "window";
  if (scope === "form") return form ?? self;
  return self;
}
