import type { Option } from "@/registry/bases/radix/components/option-card";

export function mergeOptions(
  results: readonly Option[],
  known: ReadonlyMap<string, Option>,
  selected: readonly string[],
  /** Label for a selected value not yet in the results, set from outside the picker. */
  labelFor?: (value: string) => string | undefined,
): Option[] {
  const seen = new Set(results.map((o) => o.value));
  const extra: Option[] = [];
  for (const v of selected) {
    const o = known.get(v);
    if (seen.has(v)) continue;
    if (o) extra.push(o);
    else {
      const label = labelFor?.(v);
      if (label) extra.push({ value: v, label });
    }
  }
  return [...extra, ...results];
}
