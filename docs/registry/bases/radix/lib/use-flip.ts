"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

import { flipDeltas } from "@/registry/bases/radix/lib/flip-logic";

/** Animates a keyed list's reorder with FLIP; spread `register(key)` as a ref on each item. */
export function useFlip(order: readonly string[], durationMs = 220) {
  const nodes = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  const prevOrder = useRef<readonly string[]>(order);
  const running = useRef<Animation[]>([]);

  const register = useCallback(
    (key: string) => (node: HTMLElement | null) => {
      if (node) nodes.current.set(key, node);
      else nodes.current.delete(key);
    },
    [],
  );

  // No deps on purpose: cheap, and keeps the recorded offsets fresh every render.
  useLayoutEffect(() => {
    const changed =
      prevOrder.current.length !== order.length ||
      prevOrder.current.some((k, i) => k !== order[i]);
    if (changed) {
      for (const a of running.current) a.cancel();
      running.current = [];
    }
    const next = new Map<string, number>();
    for (const [key, node] of nodes.current) next.set(key, node.offsetTop);

    if (changed) {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (!reduce) {
        const deltas = flipDeltas(prevOrder.current, order, tops.current, next);
        for (const [key, delta] of deltas) {
          const anim = nodes.current
            .get(key)
            ?.animate(
              [
                { transform: `translateY(${delta}px)` },
                { transform: "translateY(0)" },
              ],
              {
                duration: durationMs,
                easing: "cubic-bezier(0.23, 1, 0.32, 1)",
              },
            );
          if (anim) running.current.push(anim);
        }
      }
    }
    tops.current = next;
    prevOrder.current = order;
  });

  return register;
}
