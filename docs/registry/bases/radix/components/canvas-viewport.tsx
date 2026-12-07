"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useRef,
} from "react";

import {
  clientToDesign,
  type PanTarget,
  percentOf,
  scaleForPercent,
  zoomKeyAction,
} from "@/registry/bases/radix/components/canvas-viewport-logic";
import { isTextEntryTarget } from "@/registry/bases/radix/components/use-editor-shortcuts";
import {
  stageTouchAction,
  useZoomPan,
} from "@/registry/bases/radix/components/use-zoom-pan";
import { ZoomControls } from "@/registry/bases/radix/components/zoom-controls";
import { cn } from "@/registry/bases/radix/lib/utils";

type Size = { w: number; h: number };

/** Creates the zoom and pan state for a CanvasViewport, shared with its toolbar. */
export function useCanvasViewport(
  design: Size,
  options: { panTarget?: PanTarget } = {},
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pan = useZoomPan(stageRef, design, {
    panTarget: options.panTarget ?? "background",
  });
  const percent = percentOf(pan.view.scale, pan.fit.w, design.w);
  return {
    stageRef,
    design,
    panTarget: options.panTarget ?? "background",
    pan,
    percent,
    setPercent: (next: number) =>
      pan.zoomTo(scaleForPercent(next, pan.fit.w, design.w)),
    fit: pan.reset,
  };
}
export type CanvasViewportController = ReturnType<typeof useCanvasViewport>;

export function toDesignPoint(
  controller: CanvasViewportController,
  event: { clientX: number; clientY: number },
): { x: number; y: number } | null {
  const el = controller.stageRef.current;
  const { design, pan } = controller;
  if (!el || design.w <= 0) return null;
  return clientToDesign(
    event,
    el.getBoundingClientRect(),
    pan.view,
    pan.fit.w / design.w,
    design,
  );
}

export function CanvasViewport({
  controller,
  children,
  label = "Canvas",
  checkerboard = true,
  clip = true,
  className,
}: {
  controller: CanvasViewportController;
  children: ReactNode;
  /** Accessible name of the surface. */
  label?: string;
  checkerboard?: boolean;
  /** Clip layers to the artboard (default). Off: they spill over the stage. */
  clip?: boolean;
  className?: string;
}) {
  const { stageRef, design, pan, percent } = controller;
  const k = design.w > 0 ? pan.fit.w / design.w : 1;
  const artboard: CSSProperties = {
    width: design.w,
    height: design.h,
    transform: `translate(calc(-50% + ${pan.view.x}px), calc(-50% + ${pan.view.y}px)) scale(${k * pan.view.scale})`,
    transition: pan.smooth
      ? "transform var(--dur-base) var(--ease-out-strong)"
      : "none",
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // Keys typed into something inside the artboard (an inline text editor) belong to it.
    const act = zoomKeyAction(e, isTextEntryTarget(e.target));
    if (!act) return;
    e.preventDefault();
    if (act === "fit") controller.fit();
    else if (act === "actual") controller.setPercent(100);
    else controller.setPercent(percent * (act === "in" ? 1.25 : 0.8));
  };
  return (
    <div
      data-slot="canvas-viewport"
      className={cn(
        "relative min-w-0 overflow-hidden rounded-xl border border-edge bg-muted/40",
        className,
      )}
    >
      <div
        ref={stageRef}
        role="application"
        tabIndex={0}
        aria-roledescription="canvas"
        aria-label={`${label}, ${percent}%. Plus and minus zoom, 0 fits, 1 is 100%.`}
        onKeyDown={onKeyDown}
        {...pan.handlers}
        style={{ touchAction: stageTouchAction(pan.zoomed) }}
        className={cn(
          "relative size-full min-h-48 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
          pan.dragging
            ? "cursor-grabbing"
            : pan.zoomed && controller.panTarget === "background"
              ? "cursor-grab"
              : "cursor-default",
        )}
      >
        <div
          style={artboard}
          className={cn(
            "absolute top-1/2 left-1/2 origin-center bg-surface shadow-[var(--depth-sm)] ring-1 ring-edge",
            clip && "overflow-hidden",
            checkerboard &&
              "[background-image:conic-gradient(var(--color-muted)_25%,transparent_0_50%,var(--color-muted)_0_75%,transparent_0)] [background-size:16px_16px]",
          )}
        >
          {children}
        </div>
      </div>
      <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-lg border border-edge bg-surface p-1 shadow-[var(--depth-sm)]">
        <ZoomControls
          value={percent / 100}
          fit={k > 0 ? Math.round(k * 100) / 100 : undefined}
          onChange={(v) => {
            // The fit step is rounded for display; land on a true fit (pan reset).
            const f = k > 0 ? Math.round(k * 100) / 100 : undefined;
            if (f !== undefined && Math.abs(v - f) < 1e-6) controller.fit();
            else controller.setPercent(v * 100);
          }}
        />
      </div>
    </div>
  );
}
