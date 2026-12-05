export { reasonProblem } from "@/registry/bases/radix/components/reasoned-action-dialog-logic";

export function reasonProgress(value: string, minLength?: number): string {
  const n = value.trim().length;
  if (!minLength || n >= minLength) return "";
  return `${minLength - n} more character${minLength - n === 1 ? "" : "s"} needed`;
}
