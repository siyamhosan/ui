"use client";

import { useMemo, useState } from "react";

import {
  EMPTY_TABLE_SELECTION,
  type TableSelection,
} from "@/registry/bases/radix/components/table-selection";

/** Controlled row selection for the table components. */
export type AdminTableSelection = {
  value: TableSelection;
  onChange: (next: TableSelection) => void;
};

/** Owns one table's selection state; pass it as the table's `selection`. */
export function useAdminTableSelection(): AdminTableSelection & {
  ids: readonly string[];
  clear: () => void;
} {
  const [value, setValue] = useState<TableSelection>(EMPTY_TABLE_SELECTION);
  return useMemo(
    () => ({
      value,
      onChange: setValue,
      ids: value.ids,
      clear: () => setValue(EMPTY_TABLE_SELECTION),
    }),
    [value],
  );
}
