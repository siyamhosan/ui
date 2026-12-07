export function moveIndex(
  key: string,
  from: number,
  disabled: readonly boolean[],
): number | null {
  const count = disabled.length;
  const enabled = (i: number) => !disabled[i];
  if (key === "Home") return disabled.findIndex((_, i) => enabled(i));
  if (key === "End") {
    for (let i = count - 1; i >= 0; i--) if (enabled(i)) return i;
    return -1;
  }
  const step =
    key === "ArrowRight" || key === "ArrowDown"
      ? 1
      : key === "ArrowLeft" || key === "ArrowUp"
        ? -1
        : 0;
  if (step === 0 || count === 0) return null;
  for (let n = 1; n <= count; n++) {
    const i = (((from + step * n) % count) + count) % count;
    if (enabled(i)) return i;
  }
  return null;
}

export function tabbableIndex(
  selected: number,
  disabled: readonly boolean[],
): number {
  if (selected >= 0 && !disabled[selected]) return selected;
  return disabled.findIndex((d) => !d);
}
