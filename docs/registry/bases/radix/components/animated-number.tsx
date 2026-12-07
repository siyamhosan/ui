"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useRef, useState } from "react";

import {
  RISE_MS,
  rose,
  TWEEN_MS,
  wholePercentValue,
} from "@/registry/bases/radix/components/animated-number-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const ROLL = { duration: TWEEN_MS, easing: EASE_OUT };
const FADE = { duration: 350, easing: "ease-out" };

function useRose(value: number) {
  const previous = useRef<number | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const before = previous.current;
    previous.current = value;
    if (!rose(before, value)) {
      setOn(false);
      return;
    }
    setOn(true);
    const id = window.setTimeout(() => setOn(false), RISE_MS);
    return () => window.clearTimeout(id);
  }, [value]);
  return on;
}

export function AnimatedNumber({
  value,
  prefix,
  suffix,
  cue = true,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  /** The green tint when it goes up; off for numbers where up is not good news. */
  cue?: boolean;
  className?: string;
}) {
  const up = useRose(value);
  return (
    <NumberFlow
      data-slot="animated-number"
      value={value}
      locales="en-US"
      prefix={prefix}
      suffix={suffix}
      transformTiming={ROLL}
      spinTiming={ROLL}
      opacityTiming={FADE}
      className={cn(
        "tabular-nums",
        cue && up
          ? "text-success transition-none"
          : "transition-colors duration-1000 motion-reduce:transition-none",
        className,
        cue && up && "text-success",
      )}
    />
  );
}

export function AnimatedPercent({
  share,
  suffix = "%",
  cue,
  className,
}: {
  share: number;
  /** After the number, e.g. "% submitted". */
  suffix?: string;
  cue?: boolean;
  className?: string;
}) {
  const value = wholePercentValue(share);
  if (value === null)
    return (
      <span className={cn("tabular-nums", className)}>{`<1${suffix}`}</span>
    );
  return (
    <AnimatedNumber
      value={value}
      suffix={suffix}
      cue={cue}
      className={className}
    />
  );
}
