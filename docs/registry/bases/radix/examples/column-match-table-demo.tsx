"use client";

import { useState } from "react";

import {
  IGNORE_TARGET,
  type MapColumn,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper-logic";
import { ColumnMatchTable } from "@/registry/bases/radix/components/column-match-table";

const TARGETS: MapTarget[] = [
  { key: "team", label: "Team name", required: true, group: "Team" },
  { key: "email", label: "Contact email", required: true, group: "Team" },
  { key: "tag", label: "Tag", group: "Team" },
  { key: "player", label: "Full name", group: "Player" },
];

const INITIAL: MapColumn[] = [
  {
    source: "Team",
    samples: ["Red Wolves", "Night Owls"],
    autoMatched: true,
    target: "team",
  },
  {
    source: "Contact",
    samples: ["cap@wolves.example", "lead@owls.example"],
    target: "email",
  },
  { source: "Tag", samples: ["RW", "NO"], autoMatched: true, target: "tag" },
  {
    source: "Notes",
    samples: ["Late sign-up", "Needs a referee"],
    target: null,
  },
];

export default function ColumnMatchTableDemo() {
  const [columns, setColumns] = useState(INITIAL);
  return (
    <ColumnMatchTable
      className="w-full"
      columns={columns}
      targets={TARGETS}
      ignorable
      onChange={(_source, target, index) =>
        setColumns((cs) =>
          cs.map((c, i) =>
            i === index
              ? {
                  ...c,
                  target: target === IGNORE_TARGET ? null : target,
                  ignored: target === IGNORE_TARGET,
                  autoMatched: false,
                }
              : c,
          ),
        )
      }
      onClearAll={() =>
        setColumns((cs) =>
          cs.map((c) => ({
            ...c,
            target: null,
            ignored: false,
            autoMatched: false,
          })),
        )
      }
    />
  );
}
