export function focusIndexAfterRemoval(
  index: number,
  count: number,
): number | null {
  if (count <= 1 || index < 0 || index >= count) return null;
  return index < count - 1 ? index : index - 1;
}
