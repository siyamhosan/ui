export function percentOf(viewScale: number, fitW: number, naturalW: number) {
  return naturalW > 0 && fitW > 0
    ? Math.round(((viewScale * fitW) / naturalW) * 100)
    : 100;
}

export function scaleForPercent(
  percent: number,
  fitW: number,
  naturalW: number,
) {
  return fitW > 0 && naturalW > 0 ? ((percent / 100) * naturalW) / fitW : 1;
}

export function zoomKey(key: string): "in" | "out" | "fit" | "actual" | null {
  if (key === "+" || key === "=") return "in";
  if (key === "-" || key === "_") return "out";
  if (key === "0") return "fit";
  if (key === "1") return "actual";
  return null;
}

export function zoomKeyAction(
  e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean },
  typing: boolean,
): "in" | "out" | "fit" | "actual" | null {
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return null;
  return zoomKey(e.key);
}

export type PanTarget = "background" | "space" | "middle";

export type PanGate = PanTarget | "any";

export function shouldStartPan(input: {
  mode: PanGate;
  button: number;
  onBackground: boolean;
  spaceHeld: boolean;
  gestureActive: boolean;
}): boolean {
  if (input.gestureActive) return true;
  switch (input.mode) {
    case "any":
      return true;
    case "background":
      return input.button === 0 && input.onBackground;
    case "space":
      return input.button === 0 && input.spaceHeld;
    case "middle":
      return input.button === 1;
  }
}

export const NON_BACKGROUND =
  "[data-canvas-layer],button,a,input,select,textarea,[role=button],[draggable=true]";

export type Rect = { left: number; top: number; width: number; height: number };

export function clientToDesign(
  point: { clientX: number; clientY: number },
  stage: Rect,
  view: { x: number; y: number; scale: number },
  fitScale: number,
  design: { w: number; h: number },
): { x: number; y: number } {
  const s = fitScale * view.scale || 1;
  return {
    x:
      (point.clientX - (stage.left + stage.width / 2) - view.x) / s +
      design.w / 2,
    y:
      (point.clientY - (stage.top + stage.height / 2) - view.y) / s +
      design.h / 2,
  };
}
