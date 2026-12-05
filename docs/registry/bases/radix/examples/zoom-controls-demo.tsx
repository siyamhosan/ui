"use client";

import { useState } from "react";

import { ZoomControls } from "@/registry/bases/radix/components/zoom-controls";

export default function ZoomControlsDemo() {
  const [zoom, setZoom] = useState(0.625);

  return (
    <div className="flex flex-col items-center gap-4">
      <ZoomControls value={zoom} onChange={setZoom} fit={0.625} />
      <div className="grid size-40 place-content-center overflow-hidden rounded-lg border bg-muted">
        <div
          className="grid size-64 place-items-center rounded-md bg-primary text-lg text-primary-foreground"
          style={{ transform: `scale(${zoom})` }}
        >
          Floor plan
        </div>
      </div>
    </div>
  );
}
