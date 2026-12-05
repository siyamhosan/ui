export function selectAllState(
  ids: readonly string[],
  selected: ReadonlySet<string>,
): boolean | "indeterminate" {
  const n = ids.filter((id) => selected.has(id)).length;
  return n === 0 ? false : n === ids.length ? true : "indeterminate";
}

export function setAll(
  selected: ReadonlySet<string>,
  ids: readonly string[],
  on: boolean,
): Set<string> {
  const next = new Set(selected);
  for (const id of ids) {
    if (on) next.add(id);
    else next.delete(id);
  }
  return next;
}

export function assetState(
  asset: { disabledReason?: string },
  pending?: boolean,
): { disabled: boolean; reason: string | undefined } {
  return {
    disabled: Boolean(asset.disabledReason) || Boolean(pending),
    reason: asset.disabledReason,
  };
}
