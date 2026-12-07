"use client";

import { useRef } from "react";

import {
  applyRangeSelection,
  type ClickMods,
  modifierClickSelection,
  modsOf,
  nextAnchor,
  type ToggleMods,
} from "@/registry/bases/radix/components/query-wide-selection-logic";

/** Shift and Ctrl/Cmd range selection for a list; put `captureMods` on each checkbox's `onClick`. */
export function useRangeSelect({
  orderedIds,
  selected,
  onChange,
  onToggle,
  isSelectable,
}: {
  orderedIds: readonly string[];
  selected: ReadonlySet<string>;
  onChange: (next: Set<string>) => void;
  onToggle?: (id: string, checked: boolean, mods: ToggleMods) => void;
  isSelectable?: (id: string) => boolean;
}) {
  const anchor = useRef<string | null>(null);
  const mods = useRef<ToggleMods>({});
  const settle = (id: string, m: ToggleMods, next: Set<string>) => {
    onChange(next);
    anchor.current = nextAnchor(anchor.current, id, m, orderedIds);
  };
  return {
    captureMods: (event: ClickMods) => {
      mods.current = modsOf(event);
    },
    toggle: (id: string, checked: boolean) => {
      const m = mods.current;
      mods.current = {};
      if (onToggle) {
        onToggle(id, checked, m);
        anchor.current = nextAnchor(anchor.current, id, m, orderedIds);
        return;
      }
      settle(
        id,
        m,
        applyRangeSelection(
          orderedIds,
          selected,
          anchor.current,
          id,
          checked,
          m,
          isSelectable,
        ),
      );
    },
    clickItem: (id: string, event: ClickMods): boolean => {
      const m = modsOf(event);
      if (isSelectable && !isSelectable(id)) return false;
      if (onToggle) {
        if (!m.range && !m.extend) return false;
        onToggle(id, m.range ? true : !selected.has(id), m);
        anchor.current = nextAnchor(anchor.current, id, m, orderedIds);
        return true;
      }
      const next = modifierClickSelection(
        orderedIds,
        selected,
        anchor.current,
        id,
        m,
        isSelectable,
      );
      if (!next) return false;
      settle(id, m, next);
      return true;
    },
  };
}
