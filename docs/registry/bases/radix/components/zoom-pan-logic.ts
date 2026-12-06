export type Size = { w: number; h: number };
export type View = { scale: number; x: number; y: number };
export type Point = { x: number; y: number };

export const MIN_SCALE = 0.5;
export const MAX_SCALE = 8;
export const FIT: View = { scale: 1, x: 0, y: 0 };

export const clampScale = (s: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

export function fitSize(natural: Size, stage: Size): Size {
  if (natural.w <= 0 || natural.h <= 0 || stage.w <= 0 || stage.h <= 0)
    return { w: 0, h: 0 };
  const k = Math.min(stage.w / natural.w, stage.h / natural.h, 1);
  return { w: natural.w * k, h: natural.h * k };
}

export function actualScale(natural: Size, fit: Size): number {
  return fit.w > 0 ? clampScale(natural.w / fit.w) : 1;
}

export function clampView(view: View, fit: Size, stage: Size): View {
  const scale = clampScale(view.scale);
  const maxX = Math.max(0, (fit.w * scale - stage.w) / 2);
  const maxY = Math.max(0, (fit.h * scale - stage.h) / 2);
  return {
    scale,
    x: Math.min(maxX, Math.max(-maxX, view.x)),
    y: Math.min(maxY, Math.max(-maxY, view.y)),
  };
}

export function zoomAt(
  view: View,
  nextScale: number,
  anchor: Point,
  fit: Size,
  stage: Size,
): View {
  const scale = clampScale(nextScale);
  const ratio = scale / view.scale;
  return clampView(
    {
      scale,
      x: anchor.x - (anchor.x - view.x) * ratio,
      y: anchor.y - (anchor.y - view.y) * ratio,
    },
    fit,
    stage,
  );
}

export function wheelFactor(deltaY: number, ctrlKey: boolean): number {
  const k = ctrlKey ? 0.01 : 0.0015;
  return Math.exp(-Math.max(-300, Math.min(300, deltaY)) * k);
}

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const midpoint = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export function pdfSrc(src: string, page = 1): string {
  const base = src.split("#")[0] ?? src;
  return `${base}#page=${Math.max(1, Math.floor(page))}&view=FitH`;
}
