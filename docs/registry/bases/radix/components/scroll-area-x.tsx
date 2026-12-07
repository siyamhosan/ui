"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  type EdgeState,
  edgeState,
  pageStep,
  scrollTargetFor,
} from "@/registry/bases/radix/components/scroll-area-x-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

const FADE =
  "[--fade:1.75rem] data-[start=true]:[mask-image:linear-gradient(to_right,transparent,black_var(--fade))] data-[end=true]:[mask-image:linear-gradient(to_left,transparent,black_var(--fade))] data-[start=true]:data-[end=true]:[mask-image:linear-gradient(to_right,transparent,black_var(--fade),black_calc(100%-var(--fade)),transparent)]";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Arrow({
  side,
  onClick,
}: {
  side: "start" | "end";
  onClick: () => void;
}) {
  const Icon = side === "start" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    // Pointer-only convenience: keyboard and screen-reader users reach every
    // item through the links themselves, and focus scrolls them into view.
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      data-slot="scroll-area-x-arrow"
      data-side={side}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-10 grid size-6 -translate-y-1/2 place-items-center rounded-full border border-edge bg-surface text-muted-foreground shadow-[var(--depth-sm)] transition-colors hover:text-foreground",
        side === "start" ? "left-0" : "right-0",
      )}
    >
      <Icon className="size-3.5" />
    </button>
  );
}

export function ScrollAreaX({
  children,
  activeKey,
  arrows,
  className,
  viewportClassName,
}: {
  children: ReactNode;
  /** Changing this scrolls the active child into view. */
  activeKey?: string;
  /** Pointer arrows over the faded edges (hidden from assistive tech). */
  arrows?: boolean;
  className?: string;
  viewportClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState<EdgeState>({ start: false, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = edgeState(el.scrollLeft, el.clientWidth, el.scrollWidth);
    setEdge((prev) =>
      prev.start === next.start && prev.end === next.end ? prev : next,
    );
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = ref.current;
    const active = el?.querySelector<HTMLElement>(
      '[aria-current], [data-active="true"]',
    );
    if (!el || !active) return;
    const box = el.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const target = scrollTargetFor({
      scrollLeft: el.scrollLeft,
      clientWidth: el.clientWidth,
      itemLeft: item.left - box.left + el.scrollLeft,
      itemWidth: item.width,
    });
    if (target !== el.scrollLeft)
      el.scrollTo({
        left: target,
        behavior: reducedMotion() ? "auto" : "smooth",
      });
  }, [activeKey]);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({
      left: dir * pageStep(el.clientWidth),
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <div
      data-slot="scroll-area-x"
      className={cn("relative min-w-0", className)}
    >
      <div
        ref={ref}
        data-start={edge.start}
        data-end={edge.end}
        onScroll={measure}
        className={cn(
          "[scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden",
          FADE,
          viewportClassName,
        )}
      >
        {children}
      </div>
      {arrows && edge.start ? (
        <Arrow side="start" onClick={() => scrollBy(-1)} />
      ) : null}
      {arrows && edge.end ? (
        <Arrow side="end" onClick={() => scrollBy(1)} />
      ) : null}
    </div>
  );
}
