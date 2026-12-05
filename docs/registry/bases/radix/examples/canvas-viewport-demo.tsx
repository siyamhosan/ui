"use client";

import {
  CanvasViewport,
  useCanvasViewport,
} from "@/registry/bases/radix/components/canvas-viewport";

const DESIGN = { w: 1200, h: 675 };

export default function CanvasViewportDemo() {
  const canvas = useCanvasViewport(DESIGN);
  return (
    <CanvasViewport
      controller={canvas}
      label="Event banner"
      className="h-96 w-full max-w-xl"
    >
      <div className="relative size-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white">
        <div className="absolute top-24 left-24 text-7xl font-semibold">
          Spring Cup 2026
        </div>
        <div className="absolute top-52 left-24 text-3xl opacity-80">
          Group stage starts 12 May
        </div>
        <div className="absolute right-24 bottom-24 size-40 rounded-full bg-white/80" />
      </div>
    </CanvasViewport>
  );
}
