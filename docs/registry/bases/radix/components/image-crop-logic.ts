/** A rectangle in source pixels of the upright picture after `rotation` degrees clockwise, in the shape the upload API takes. */
export type ImageCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: QuarterTurn;
};

export type QuarterTurn = 0 | 90 | 180 | 270;

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 0.25;

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function nextQuarterTurn(rotation: QuarterTurn): QuarterTurn {
  return ((rotation + 90) % 360) as QuarterTurn;
}

export function zoomKey(key: string): 1 | -1 | null {
  if (key === "+" || key === "=") return 1;
  if (key === "-" || key === "_") return -1;
  return null;
}

export function toImageCrop(
  area: { x: number; y: number; width: number; height: number },
  size: { width: number; height: number },
  rotation: QuarterTurn,
  square = true,
): ImageCrop {
  const { width: w, height: h } = turnedSize(size, rotation);
  let width = Math.max(1, Math.min(w, Math.round(area.width)));
  let height = Math.max(1, Math.min(h, Math.round(area.height)));
  if (square) width = height = Math.min(width, height);
  const x = Math.min(Math.max(0, Math.round(area.x)), w - width);
  const y = Math.min(Math.max(0, Math.round(area.y)), h - height);
  return { x, y, width, height, rotation };
}

export function turnedSize(
  size: { width: number; height: number },
  rotation: QuarterTurn,
): { width: number; height: number } {
  return rotation === 90 || rotation === 270
    ? { width: size.height, height: size.width }
    : { width: size.width, height: size.height };
}

export function centreSquareCrop(size: {
  width: number;
  height: number;
}): ImageCrop {
  const side = Math.max(1, Math.min(size.width, size.height));
  return {
    x: Math.floor((size.width - side) / 2),
    y: Math.floor((size.height - side) / 2),
    width: side,
    height: side,
    rotation: 0,
  };
}

export function cropOutputSize(
  crop: { width: number; height: number },
  maxEdge: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(crop.width, crop.height));
  return {
    width: Math.max(1, Math.round(crop.width * scale)),
    height: Math.max(1, Math.round(crop.height * scale)),
  };
}
