"use client";

import { useRef, useState } from "react";

import {
  type ImageCrop,
  ImageCropDialog,
} from "@/registry/bases/radix/components/image-crop-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

function samplePicture(): Promise<File | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, "#38bdf8");
  sky.addColorStop(1, "#fde68a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 640);
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(640, 260, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#15803d";
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, 470);
  ctx.lineTo(260, 330);
  ctx.lineTo(520, 480);
  ctx.lineTo(760, 380);
  ctx.lineTo(960, 470);
  ctx.lineTo(960, 640);
  ctx.fill();
  return new Promise((resolve) =>
    canvas.toBlob((blob) =>
      resolve(
        blob ? new File([blob], "sample.png", { type: "image/png" }) : null,
      ),
    ),
  );
}

export default function ImageCropDialogDemo() {
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [saved, setSaved] = useState<ImageCrop | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          setPicked(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => void samplePicture().then(setPicked)}>
          Crop a sample picture
        </Button>
        <Button variant="outline" onClick={() => input.current?.click()}>
          Choose your own
        </Button>
      </div>
      {saved ? (
        <p className="text-sm text-muted-foreground">
          Kept {saved.width} x {saved.height} px from {saved.x}, {saved.y},
          turned {saved.rotation}°
        </p>
      ) : null}
      <ImageCropDialog
        file={picked}
        onOpenChange={(open) => {
          if (!open) setPicked(null);
        }}
        onSave={(crop) => {
          setSaved(crop);
          setPicked(null);
        }}
      />
    </div>
  );
}
