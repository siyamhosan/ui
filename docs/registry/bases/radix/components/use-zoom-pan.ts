"use client";

import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  NON_BACKGROUND,
  type PanGate,
  shouldStartPan,
} from "@/registry/bases/radix/components/canvas-viewport-logic";
import {
  clampView,
  distance,
  FIT,
  fitSize,
  midpoint,
  type Point,
  type Size,
  type View,
  wheelFactor,
  zoomAt,
} from "@/registry/bases/radix/components/evidence-zoom-logic";

const OWNS_SPACE =
  "input,textarea,select,button,a[href],summary,[contenteditable=''],[contenteditable='true']," +
  "[role=textbox],[role=combobox],[role=button],[role=checkbox],[role=switch],[role=radio]," +
  "[role=tab],[role=menuitem],[role=option],[role=slider]";

export function spaceBelongsToTarget(target: EventTarget | null): boolean {
  return (
    typeof target === "object" &&
    target !== null &&
    "closest" in target &&
    !!(target as Element).closest(OWNS_SPACE)
  );
}

function anchorIn(el: HTMLElement | null, p: Point): Point {
  const r = el?.getBoundingClientRect();
  return r
    ? { x: p.x - r.left - r.width / 2, y: p.y - r.top - r.height / 2 }
    : { x: 0, y: 0 };
}

export function stageTouchAction(zoomed: boolean): "none" | "pan-y" {
  return zoomed ? "none" : "pan-y";
}

function isBackground(target: EventTarget | null, stage: Element | null) {
  if (!(target instanceof Element)) return false;
  const hit = target.closest(NON_BACKGROUND);
  return !hit || !stage?.contains(hit);
}

/** Wheel, pinch and drag zoom and pan state for one stage element. */
export function useZoomPan(
  stageEl: RefObject<HTMLElement | null>,
  natural: Size | null,
  options: { panTarget?: PanGate } = {},
) {
  const panTarget = options.panTarget ?? "any";
  const spaceHeld = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const [stage, setStage] = useState<Size>({ w: 0, h: 0 });
  const [raw, setRaw] = useState<View>(FIT);
  // Button / key zooms ease; wheel, pinch and drag follow the input directly.
  const [smooth, setSmooth] = useState(true);
  const [dragging, setDragging] = useState(false);

  const fit = natural ? fitSize(natural, stage) : { w: 0, h: 0 };
  const view = clampView(raw, fit, stage);

  const fitRef = useRef(fit);
  const stageRef = useRef(stage);
  const hasNatural = useRef(false);
  fitRef.current = fit;
  stageRef.current = stage;
  hasNatural.current = natural !== null;

  useEffect(() => {
    const el = stageEl.current;
    if (!el) return;
    const measure = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageEl]);

  // React attaches wheel listeners as passive, so preventDefault needs a native one.
  useEffect(() => {
    const el = stageEl.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!hasNatural.current) return;
      e.preventDefault();
      setSmooth(false);
      const a = anchorIn(el, { x: e.clientX, y: e.clientY });
      setRaw((v) =>
        zoomAt(
          v,
          v.scale * wheelFactor(e.deltaY, e.ctrlKey),
          a,
          fitRef.current,
          stageRef.current,
        ),
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [stageEl]);

  // Space-to-pan: track the key on the stage while that mode is on.
  useEffect(() => {
    const el = stageEl.current;
    if (!el || panTarget !== "space") return;
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space" || spaceBelongsToTarget(e.target)) return;
      spaceHeld.current = true;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") spaceHeld.current = false;
    };
    const reset = () => {
      spaceHeld.current = false;
    };
    el.addEventListener("keydown", down);
    el.addEventListener("keyup", up);
    el.addEventListener("blur", reset);
    return () => {
      el.removeEventListener("keydown", down);
      el.removeEventListener("keyup", up);
      el.removeEventListener("blur", reset);
    };
  }, [stageEl, panTarget]);

  const anchorOf = (p: Point) => anchorIn(stageEl.current, p);

  const zoomTo = (next: number) => {
    setSmooth(true);
    setRaw(zoomAt(view, next, { x: 0, y: 0 }, fit, stage));
  };
  const reset = () => {
    setSmooth(true);
    setRaw(FIT);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (!natural) return;
    if (
      !shouldStartPan({
        mode: panTarget,
        button: e.button,
        onBackground: isBackground(e.target, e.currentTarget),
        spaceHeld: spaceHeld.current,
        gestureActive: pointers.current.size > 0,
      })
    )
      return;
    if (panTarget === "middle") e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setSmooth(false);
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current.entries()].find(
      ([id]) => id !== e.pointerId,
    )?.[1];
    pointers.current.set(e.pointerId, next);
    if (other) {
      // Pinch: scale by the change in finger distance around their midpoint.
      const ratio = distance(next, other) / (distance(prev, other) || 1);
      const a = anchorOf(midpoint(next, other));
      setRaw((v) => zoomAt(v, v.scale * ratio, a, fit, stage));
    } else {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      setRaw((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }, fit, stage));
    }
  };
  const onPointerEnd = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
  };
  // A dropped capture (element removed, browser took over) never sends pointerup.
  const onLostPointerCapture = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
  };

  const zoomed = view.scale > 1.001;
  const onDoubleClick = (e: { clientX: number; clientY: number }) => {
    setSmooth(true);
    setRaw(
      zoomed
        ? FIT
        : zoomAt(view, 2, anchorOf({ x: e.clientX, y: e.clientY }), fit, stage),
    );
  };

  return {
    fit,
    view,
    zoomed,
    smooth,
    dragging,
    zoomTo,
    reset,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture,
      onDoubleClick,
    },
  };
}
