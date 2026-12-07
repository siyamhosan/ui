"use client";

import { useEffect, useRef, useState } from "react";

import {
  easeOutCubic,
  lerpValues,
  TWEEN_MS,
  tweenPlan,
  tweenProgress,
} from "@/registry/bases/radix/components/animated-number-logic";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Eases `target` to each new value over `durationMs` (ease-out), one animation frame at a time. */
export function useTweenedValues(
  target: readonly number[],
  durationMs = TWEEN_MS,
): readonly number[] {
  const [shown, setShown] = useState<readonly number[]>(target);
  const current = useRef<readonly number[]>(target);
  useEffect(() => {
    const from = current.current;
    const plan = tweenPlan(from, target, reducedMotion());
    if (plan === "none") return;
    if (plan === "snap") {
      current.current = target;
      setShown(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = tweenProgress(now - start, durationMs);
      const next = t >= 1 ? target : lerpValues(from, target, easeOutCubic(t));
      current.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);
  return shown;
}
