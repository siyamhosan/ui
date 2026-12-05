import type { Option } from "@/registry/bases/radix/components/option-card";

export type SelectionSummary =
  | { kind: "empty" }
  | { kind: "all"; count: number }
  | {
      kind: "chips";
      chips: { value: string; label: string; option?: Option }[];
      overflow: number;
    };

export function selectableValues(options: readonly Option[]): string[] {
  return options.filter((o) => !o.disabled).map((o) => o.value);
}

export function isAllSelected(
  options: readonly Option[],
  value: readonly string[],
): boolean {
  const all = selectableValues(options);
  return all.length > 1 && all.every((v) => value.includes(v));
}

export function toggleAll(
  options: readonly Option[],
  value: readonly string[],
): string[] {
  const all = selectableValues(options);
  if (isAllSelected(options, value)) {
    return value.filter((v) => !all.includes(v));
  }
  return [...value, ...all.filter((v) => !value.includes(v))];
}

export function summarizeSelection(
  options: readonly Option[],
  value: readonly string[],
  maxChips: number,
): SelectionSummary {
  if (value.length === 0) return { kind: "empty" };
  if (isAllSelected(options, value)) {
    return { kind: "all", count: value.length };
  }
  const byValue = new Map(options.map((o) => [o.value, o]));
  const chips = value.map((v) => {
    const option = byValue.get(v);
    return { value: v, label: option?.label ?? v, option };
  });
  return {
    kind: "chips",
    chips: chips.slice(0, maxChips),
    overflow: Math.max(0, chips.length - maxChips),
  };
}

export function creatableText(
  options: readonly Option[],
  query: string,
  value: readonly string[],
): string | null {
  const text = query.trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  if (
    options.some(
      (o) => o.label.toLowerCase() === lower || o.value.toLowerCase() === lower,
    )
  )
    return null;
  if (value.some((v) => v.toLowerCase() === lower)) return null;
  return text;
}

export function addCreated(
  value: readonly string[],
  text: string,
  multiple: boolean,
): string[] {
  return multiple ? [...value, text] : [text];
}
