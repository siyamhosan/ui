"use client";

import { RotateCwIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

import { FormDialog } from "@/registry/bases/radix/components/form-overlay";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  clampZoom,
  type ImageCrop,
  MAX_ZOOM,
  MIN_ZOOM,
  nextQuarterTurn,
  type QuarterTurn,
  toImageCrop,
  ZOOM_STEP,
  zoomKey,
} from "@/registry/bases/radix/components/image-crop-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Slider } from "@/registry/bases/radix/ui/slider";

export type { ImageCrop } from "@/registry/bases/radix/components/image-crop-logic";

export function ImageCropDialog({
  file,
  onOpenChange,
  onSave,
  title = "Crop picture",
  description = "Drag to move the picture. Zoom with the slider, the mouse wheel, a pinch or the + and - keys.",
  saveLabel = "Save picture",
  aspect = 1,
  shape = "circle",
  rotate = true,
}: {
  /** The picture to crop; the dialog is open while it is set. */
  file: File | null;
  onOpenChange(open: boolean): void;
  onSave(crop: ImageCrop): unknown | Promise<unknown>;
  title?: string;
  description?: string;
  saveLabel?: string;
  /** Width / height of the kept area. 1 keeps a square. */
  aspect?: number;
  /** How the result is shown elsewhere: a round mask for avatars, square for logos. */
  shape?: "circle" | "square";
  /** Offer the quarter-turn button. */
  rotate?: boolean;
}) {
  const zoomId = useId();
  const [url, setUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<QuarterTurn>(0);
  const [area, setArea] = useState<Area | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setArea(null);
    setSize(null);
    if (!file) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const stepZoom = (direction: 1 | -1) =>
    setZoom((z) => clampZoom(z + direction * ZOOM_STEP));

  return (
    <FormDialog
      open={file !== null}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      submitLabel={saveLabel}
      success={false}
      errorTitle="Couldn't save the picture"
      submitDisabled={!area || !size}
      submitDisabledReason="The picture is still loading."
      onSubmit={async () => {
        if (!area || !size) return;
        await onSave(toImageCrop(area, size, rotation, aspect === 1));
      }}
      className="sm:max-w-lg"
    >
      <fieldset
        data-slot="image-crop"
        className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0"
        // Zoom keys work from the crop area or any control in it; arrow keys belong to the cropper.
        onKeyDown={(e) => {
          const direction = zoomKey(e.key);
          if (!direction || e.target instanceof HTMLInputElement) return;
          e.preventDefault();
          stepZoom(direction);
        }}
      >
        <legend className="sr-only">Crop and zoom</legend>
        <div
          className={cn(
            "relative h-72 w-full overflow-hidden rounded-lg bg-muted sm:h-80",
            "[&_.reactEasyCrop_CropArea]:focus-visible:outline-2 [&_.reactEasyCrop_CropArea]:focus-visible:outline-offset-2 [&_.reactEasyCrop_CropArea]:focus-visible:outline-ring",
          )}
        >
          {url ? (
            <Cropper
              image={url}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              cropShape={shape === "circle" ? "round" : "rect"}
              showGrid={false}
              zoomSpeed={0.5}
              keyboardStep={10}
              onCropChange={setCrop}
              onZoomChange={(z) => setZoom(clampZoom(z))}
              onCropComplete={(_, pixels) => setArea(pixels)}
              onMediaLoaded={(m) =>
                setSize({ width: m.naturalWidth, height: m.naturalHeight })
              }
              cropperProps={{
                "aria-label":
                  "Crop area. Arrow keys move the picture; plus and minus zoom.",
              }}
              mediaProps={{ alt: "" }}
            />
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <IconButton
            aria-label="Zoom out"
            icon={<ZoomOutIcon />}
            size="sm"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => stepZoom(-1)}
          />
          <Slider
            id={zoomId}
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={[zoom]}
            onValueChange={([z]) => setZoom(clampZoom(z ?? MIN_ZOOM))}
            thumbLabel="Zoom"
            thumbValueText={`${Math.round(zoom * 100)}%`}
            className="flex-1"
          />
          <IconButton
            aria-label="Zoom in"
            icon={<ZoomInIcon />}
            size="sm"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => stepZoom(1)}
          />
          {rotate ? (
            <IconButton
              aria-label="Turn a quarter clockwise"
              icon={<RotateCwIcon />}
              size="sm"
              variant="outline"
              tooltip
              onClick={() => setRotation(nextQuarterTurn)}
            />
          ) : null}
        </div>
      </fieldset>
    </FormDialog>
  );
}
