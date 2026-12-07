"use client";

import { type RefObject, useLayoutEffect, useState } from "react";

export function fillHeight(input: {
  /** Visible height of the scroll container. */
  containerHeight: number;
  /** Top of the box inside the container's scrolled content. */
  offsetTop: number;
  /** Bottom padding of the container, kept as breathing room. */
  paddingBottom: number;
  min: number;
}): number {
  const free = input.containerHeight - input.offsetTop - input.paddingBottom;
  return Math.max(input.min, Math.floor(free));
}

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll") return p;
  }
  return null;
}

/** Applies `fillHeight` to `ref` while `enabled` and the media query matches (default md and up). */
export function useFillHeight(
  ref: RefObject<HTMLElement | null>,
  {
    enabled = true,
    minRem = 28,
    media = "(min-width: 48rem)",
  }: { enabled?: boolean; minRem?: number; media?: string } = {},
): number | undefined {
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) {
      setHeight(undefined);
      return;
    }
    const mq = window.matchMedia(media);
    const container = scrollParent(el);
    const measure = () => {
      if (!mq.matches) return setHeight(undefined);
      const rem = Number.parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const top = el.getBoundingClientRect().top;
      const next = container
        ? fillHeight({
            containerHeight: container.clientHeight,
            offsetTop:
              top - container.getBoundingClientRect().top + container.scrollTop,
            paddingBottom: Number.parseFloat(
              getComputedStyle(container).paddingBottom,
            ),
            min: minRem * rem,
          })
        : fillHeight({
            containerHeight: window.innerHeight,
            offsetTop: top + window.scrollY,
            paddingBottom: rem,
            min: minRem * rem,
          });
      setHeight((h) => (h === next ? h : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (container) ro.observe(container);
    if (el.parentElement) ro.observe(el.parentElement);
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, [ref, enabled, minRem, media]);
  return height;
}
