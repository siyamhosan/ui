export {
  maskLines,
  secretLines,
} from "@/registry/bases/radix/components/masked-value-logic";

export function secretCopyValue(value: string, copyValue?: string): string {
  return copyValue ?? value;
}
