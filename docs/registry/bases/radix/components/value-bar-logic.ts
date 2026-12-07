import { clampPercent } from "@/registry/bases/radix/components/progress-bar-logic";

export function barPercent(value: number, max: number): number {
  if (!(max > 0)) return 0;
  return clampPercent((value / max) * 100);
}
