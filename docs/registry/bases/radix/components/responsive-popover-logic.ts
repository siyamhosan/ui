export type PopoverMode = "popover" | "drawer";
export type BreakpointName = "sm" | "md" | "lg";

const BREAKPOINTS: Record<BreakpointName, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
};
const DEFAULT_BREAKPOINT = 768;

export function resolveMode({
  mode = "auto",
  isPhone,
}: {
  mode?: "auto" | PopoverMode;
  isPhone: boolean;
}): PopoverMode {
  if (mode === "popover" || mode === "drawer") return mode;
  return isPhone ? "drawer" : "popover";
}

export function breakpointWidth(bp: number | BreakpointName | undefined) {
  if (typeof bp === "number") return bp > 0 ? bp : DEFAULT_BREAKPOINT;
  if (bp && bp in BREAKPOINTS) return BREAKPOINTS[bp];
  return DEFAULT_BREAKPOINT;
}

export function breakpointQuery(bp?: number | BreakpointName): string {
  return `(max-width: ${breakpointWidth(bp) - 1}px)`;
}

export function contentHeightClass(mode: PopoverMode, maxHeight?: string) {
  if (maxHeight) return maxHeight;
  return mode === "drawer"
    ? "max-h-[85dvh]"
    : "max-h-[min(24rem,var(--radix-popover-content-available-height))]";
}

export function shouldKeepOpenOnSwitch(
  _prev: PopoverMode,
  _next: PopoverMode,
  open: boolean,
): boolean {
  return open;
}
