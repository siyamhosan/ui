import {
  centreSquareCrop,
  cropOutputSize,
  type ImageCrop,
  turnedSize,
} from "@/registry/bases/radix/components/image-crop-logic";

const UNREADABLE = "We couldn’t read that image. Try another file.";

export async function renderImageCrop(
  file: Blob,
  crop: ImageCrop | null,
  { maxEdge = 512, quality = 0.9 }: { maxEdge?: number; quality?: number } = {},
): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(UNREADABLE);
  }
  try {
    const w = bitmap.width;
    const h = bitmap.height;
    const c = crop ?? centreSquareCrop({ width: w, height: h });
    const turned = turnedSize({ width: w, height: h }, c.rotation);
    const out = cropOutputSize(c, maxEdge);
    const canvas = document.createElement("canvas");
    canvas.width = out.width;
    canvas.height = out.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error(UNREADABLE);
    context.imageSmoothingQuality = "high";
    context.scale(out.width / c.width, out.height / c.height);
    context.translate(-c.x, -c.y);
    context.translate(turned.width / 2, turned.height / 2);
    context.rotate((c.rotation * Math.PI) / 180);
    context.drawImage(bitmap, -w / 2, -h / 2);
    const webp = await toBlob(canvas, "image/webp", quality);
    if (webp?.type === "image/webp") return webp;
    // No WebP encoder (older Safari): JPEG has no transparency, so whiten it.
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, out.width, out.height);
    const jpeg = await toBlob(canvas, "image/jpeg", quality);
    if (!jpeg) throw new Error(UNREADABLE);
    return jpeg;
  } finally {
    bitmap.close();
  }
}

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
