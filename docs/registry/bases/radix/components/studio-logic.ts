export const ZOOM_STEPS = [25, 50, 75, 100, 150, 200, 300] as const;

export function stepZoom(zoom: number, dir: 1 | -1): number {
  if (dir === 1) return ZOOM_STEPS.find((z) => z > zoom) ?? zoom;
  return [...ZOOM_STEPS].reverse().find((z) => z < zoom) ?? zoom;
}

export type SaveState = "saved" | "dirty" | "saving" | "error";

export const SAVE_STATE = {
  saved: { label: "Saved", tone: "success" },
  dirty: { label: "Unsaved changes", tone: "warning" },
  saving: { label: "Saving", tone: "info" },
  error: { label: "Save failed", tone: "error" },
} as const;

export type StudioZoom = number | "fit";

export function zoomLabel(zoom: StudioZoom): string {
  return zoom === "fit" ? "Fit" : `${zoom}%`;
}

export function stepStudioZoom(zoom: StudioZoom, dir: 1 | -1): number {
  return stepZoom(zoom === "fit" ? 100 : zoom, dir);
}

export function canStepStudioZoom(zoom: StudioZoom, dir: 1 | -1): boolean {
  return zoom === "fit" || stepZoom(zoom, dir) !== zoom;
}

// One-shot tools must not announce as toggles, so they get no aria-pressed.
export function toolPressed(
  toggle: boolean | undefined,
  active: boolean | undefined,
): boolean | undefined {
  return toggle === false ? undefined : (active ?? false);
}
