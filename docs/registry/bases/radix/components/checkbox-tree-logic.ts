export type TreeLike = {
  id: string;
  /** Plain text for search and type-ahead. Falls back to the id. */
  text?: string;
  disabled?: boolean;
  children?: readonly TreeLike[];
};

export type CheckState = true | false | "mixed";

export type TreeIndex = {
  nodes: Map<string, TreeLike>;
  parent: Map<string, string | null>;
  level: Map<string, number>;
};

export function isGroup(node: TreeLike): boolean {
  return node.children !== undefined;
}

export function leafIds(node: TreeLike): string[] {
  if (!node.children) return [node.id];
  return node.children.flatMap(leafIds);
}

// A disabled group disables everything under it.
export function enabledLeafIds(node: TreeLike): string[] {
  if (node.disabled) return [];
  if (!node.children) return [node.id];
  return node.children.flatMap(enabledLeafIds);
}

export function indexTree(nodes: readonly TreeLike[]): TreeIndex {
  const index: TreeIndex = {
    nodes: new Map(),
    parent: new Map(),
    level: new Map(),
  };
  const walk = (
    list: readonly TreeLike[],
    parent: string | null,
    level: number,
  ) => {
    for (const node of list) {
      index.nodes.set(node.id, node);
      index.parent.set(node.id, parent);
      index.level.set(node.id, level);
      if (node.children) walk(node.children, node.id, level + 1);
    }
  };
  walk(nodes, null, 1);
  return index;
}

export function groupIds(nodes: readonly TreeLike[]): string[] {
  return nodes.flatMap((n) =>
    n.children ? [n.id, ...groupIds(n.children)] : [],
  );
}

export type NodeState = {
  checked: CheckState;
  selected: number;
  total: number;
};

export function nodeState(
  node: TreeLike,
  selected: ReadonlySet<string>,
  { countDisabled = false }: { countDisabled?: boolean } = {},
): NodeState {
  const counted = countDisabled ? leafIds(node) : enabledLeafIds(node);
  const total = counted.length;
  const count = counted.filter((id) => selected.has(id)).length;
  const checked: CheckState =
    total === 0
      ? false
      : count === total
        ? true
        : count === 0
          ? false
          : "mixed";
  return { checked, selected: count, total };
}

// Returns the same set when nothing changes.
export function selectLeaves(
  selected: ReadonlySet<string>,
  ids: readonly string[],
  on: boolean,
): Set<string> | ReadonlySet<string> {
  const next = new Set(selected);
  for (const id of ids) {
    if (on) next.add(id);
    else next.delete(id);
  }
  const same =
    next.size === selected.size && [...next].every((id) => selected.has(id));
  return same ? selected : next;
}

// Mixed or empty selects every enabled leaf; fully selected clears them. Disabled leaves are never touched.
export function toggleNode(
  node: TreeLike,
  selected: ReadonlySet<string>,
): ReadonlySet<string> {
  const ids = enabledLeafIds(node);
  if (ids.length === 0) return selected;
  const all = ids.every((id) => selected.has(id));
  return selectLeaves(selected, ids, !all);
}

// Length-preserving, so a match found in the folded text lines up with the original.
export function fold(text: string): string {
  let out = "";
  for (const ch of text) {
    const piece = ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    out += piece.length === ch.length ? piece : ch;
  }
  return out;
}

export function matchRange(
  text: string,
  query: string,
): [number, number] | null {
  const q = fold(query.trim());
  if (!q) return null;
  const at = fold(text).indexOf(q);
  return at < 0 ? null : [at, at + q.length];
}

export type TreeFilter = {
  visible: Set<string>;
  matches: Set<string>;
  autoExpand: Set<string>;
};

// A matching group keeps all its children; ancestors of any match stay.
export function filterTree(
  nodes: readonly TreeLike[],
  query: string,
): TreeFilter {
  const out: TreeFilter = {
    visible: new Set(),
    matches: new Set(),
    autoExpand: new Set(),
  };
  const q = query.trim();
  if (!q) {
    const all = (list: readonly TreeLike[]) => {
      for (const n of list) {
        out.visible.add(n.id);
        if (n.children) all(n.children);
      }
    };
    all(nodes);
    return out;
  }
  const showAll = (node: TreeLike) => {
    out.visible.add(node.id);
    node.children?.forEach(showAll);
  };
  const walk = (node: TreeLike): boolean => {
    const own = matchRange(node.text ?? node.id, q) !== null;
    if (own) {
      out.matches.add(node.id);
      showAll(node);
      if (node.children) out.autoExpand.add(node.id);
    }
    let below = false;
    for (const child of node.children ?? []) if (walk(child)) below = true;
    if (below) {
      out.visible.add(node.id);
      out.autoExpand.add(node.id);
    }
    return own || below;
  };
  for (const node of nodes) walk(node);
  return out;
}

export type TreeRow<N extends TreeLike = TreeLike> = {
  node: N;
  id: string;
  level: number;
  parentId: string | null;
  posinset: number;
  setsize: number;
  group: boolean;
  expanded: boolean;
};

export function flattenVisible<N extends TreeLike>(
  nodes: readonly N[],
  expanded: ReadonlySet<string>,
  visible?: ReadonlySet<string>,
): TreeRow<N>[] {
  const rows: TreeRow<N>[] = [];
  const walk = (list: readonly N[], level: number, parentId: string | null) => {
    const shown = visible ? list.filter((n) => visible.has(n.id)) : list;
    shown.forEach((node, i) => {
      const group = isGroup(node);
      const open = group && expanded.has(node.id);
      rows.push({
        node,
        id: node.id,
        level,
        parentId,
        posinset: i + 1,
        setsize: shown.length,
        group,
        expanded: open,
      });
      if (open) walk((node.children ?? []) as readonly N[], level + 1, node.id);
    });
  };
  walk(nodes, 1, null);
  return rows;
}

export type FocusMove = {
  index: number;
  expand?: string[];
  collapse?: string[];
};

export function nextFocus(
  rows: readonly TreeRow[],
  index: number,
  key: string,
): FocusMove {
  const row = rows[index];
  const last = rows.length - 1;
  if (!row) return { index: 0 };
  switch (key) {
    case "ArrowDown":
      return { index: Math.min(last, index + 1) };
    case "ArrowUp":
      return { index: Math.max(0, index - 1) };
    case "Home":
      return { index: 0 };
    case "End":
      return { index: last };
    case "ArrowRight":
      if (!row.group) return { index };
      if (!row.expanded) return { index, expand: [row.id] };
      return { index: Math.min(last, index + 1) };
    case "ArrowLeft": {
      if (row.group && row.expanded) return { index, collapse: [row.id] };
      const at = rows.findIndex((r) => r.id === row.parentId);
      return { index: at < 0 ? index : at };
    }
    case "*":
      return {
        index,
        expand: rows
          .filter((r) => r.parentId === row.parentId && r.group && !r.expanded)
          .map((r) => r.id),
      };
    default:
      return { index };
  }
}

// Finds the next row whose text starts with `buffer`, searching after `index` and wrapping.
export function typeAhead(
  rows: readonly TreeRow[],
  index: number,
  buffer: string,
): number {
  const q = fold(buffer);
  if (!q || rows.length === 0) return index;
  const start = buffer.length > 1 ? index : index + 1;
  for (let step = 0; step < rows.length; step++) {
    const i = (start + step) % rows.length;
    const row = rows[i];
    if (row && fold(row.node.text ?? row.node.id).startsWith(q)) return i;
  }
  return index;
}

export function summary(
  nodes: readonly TreeLike[],
  selected: ReadonlySet<string>,
): string {
  const leaves = nodes.flatMap(leafIds);
  const count = leaves.filter((id) => selected.has(id)).length;
  return `${count} of ${leaves.length}`;
}
