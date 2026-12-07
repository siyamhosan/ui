export type PaneName = "master" | "detail";

// Narrow screens only: the other pane is display:none.
// Nothing moves on the first render or when the value is unchanged, since StrictMode re-runs effects.
export function paneToFocus(
  previous: boolean,
  next: boolean,
  narrow: boolean,
): PaneName | null {
  if (!narrow || previous === next) return null;
  return next ? "detail" : "master";
}
