export function rovingTabStop(
  activeId: string | null | undefined,
  ids: readonly string[],
): string | undefined {
  return activeId != null && ids.includes(activeId) ? activeId : ids[0];
}
