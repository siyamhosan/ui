export type ColumnChoice = {
  key: string;
  label: string;
  /** Always shown (the name column), so a row can still be told apart. */
  locked?: boolean;
  /** Hidden until the viewer turns it on. */
  hidden?: boolean;
};

export type StoredColumns = { shown: string[]; known: string[] };

const isStored = (v: unknown): v is StoredColumns =>
  typeof v === "object" &&
  v !== null &&
  Array.isArray((v as StoredColumns).shown) &&
  Array.isArray((v as StoredColumns).known);

export function shownColumns(
  choices: readonly ColumnChoice[],
  stored: unknown,
): Set<string> {
  const kept = isStored(stored) ? stored : null;
  const shown = new Set(kept?.shown);
  const known = new Set(kept?.known);
  return new Set(
    choices
      .filter((c) =>
        c.locked ? true : known.has(c.key) ? shown.has(c.key) : !c.hidden,
      )
      .map((c) => c.key),
  );
}

export function storedChoice(
  choices: readonly ColumnChoice[],
  shown: ReadonlySet<string>,
): StoredColumns {
  return {
    shown: choices.filter((c) => shown.has(c.key)).map((c) => c.key),
    known: choices.map((c) => c.key),
  };
}

export function toggledColumns(
  choices: readonly ColumnChoice[],
  shown: ReadonlySet<string>,
  key: string,
): Set<string> {
  const next = new Set(shown);
  const choice = choices.find((c) => c.key === key);
  if (!choice || choice.locked) return next;
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

export function pickColumns<C extends { key: string }>(
  columns: readonly C[],
  shown: ReadonlySet<string>,
): C[] {
  return columns.filter((c) => shown.has(c.key));
}
