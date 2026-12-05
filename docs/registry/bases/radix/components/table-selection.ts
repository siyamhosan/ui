/** Selected row ids plus the anchor row Shift-click ranges start from. */
export type TableSelection = {
  readonly ids: readonly string[];
  readonly anchorId: string | null;
};

export const EMPTY_TABLE_SELECTION: TableSelection = {
  ids: [],
  anchorId: null,
};

export type TableSelectionGesture =
  | {
      type: "click";
      id: string;
      /** Ctrl/Cmd held, or the row checkbox was used. */
      toggle: boolean;
      range: boolean;
    }
  | { type: "selectAll" }
  | { type: "clear" };

export function tableSelectionKeyGesture(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
}): TableSelectionGesture | null {
  if (event.key === "Escape") {
    return { type: "clear" };
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
    return { type: "selectAll" };
  }
  return null;
}

function inTableOrder(
  ids: ReadonlySet<string>,
  visibleIds: readonly string[],
): string[] {
  return visibleIds.filter((id) => ids.has(id));
}

export function nextTableSelection(
  current: TableSelection,
  gesture: TableSelectionGesture,
  visibleIds: readonly string[],
): TableSelection {
  if (gesture.type === "clear") {
    return EMPTY_TABLE_SELECTION;
  }
  if (gesture.type === "selectAll") {
    return { ids: [...visibleIds], anchorId: current.anchorId };
  }
  const anchorIndex = current.anchorId
    ? visibleIds.indexOf(current.anchorId)
    : -1;
  const clickedIndex = visibleIds.indexOf(gesture.id);
  if (gesture.range && anchorIndex >= 0 && clickedIndex >= 0) {
    const range = visibleIds.slice(
      Math.min(anchorIndex, clickedIndex),
      Math.max(anchorIndex, clickedIndex) + 1,
    );
    if (!gesture.toggle) {
      return { ids: range, anchorId: current.anchorId };
    }
    const ids = new Set(current.ids);
    const adding = !ids.has(gesture.id);
    for (const id of range) {
      if (adding) {
        ids.add(id);
      } else {
        ids.delete(id);
      }
    }
    return { ids: inTableOrder(ids, visibleIds), anchorId: current.anchorId };
  }
  if (gesture.toggle) {
    const ids = new Set(current.ids);
    if (ids.has(gesture.id)) {
      ids.delete(gesture.id);
    } else {
      ids.add(gesture.id);
    }
    return { ids: inTableOrder(ids, visibleIds), anchorId: gesture.id };
  }
  return { ids: [gesture.id], anchorId: gesture.id };
}
