export type CodeLanguage = "ts" | "json";

export const CM_LANGUAGE = { ts: "typescript", json: "json" } as const;

const LINE_PX = 20;
const PAD_PX = 24;

export function rowsToHeight(rows: number): string {
  const n = Number.isFinite(rows) ? Math.max(1, Math.round(rows)) : 1;
  return `${n * LINE_PX + PAD_PX}px`;
}

export function editorDescription(language: CodeLanguage): string {
  return `Expanded ${language === "json" ? "JSON" : "TypeScript"} editor`;
}

export function isEditorReadOnly(
  readOnly: boolean | undefined,
  disabled: boolean | undefined,
): boolean {
  return Boolean(readOnly || disabled);
}
