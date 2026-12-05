"use client";

import { useState } from "react";

import {
  ColumnMapper,
  type MapColumn,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper";

const TARGETS: MapTarget[] = [
  { key: "team", label: "Team name", required: true },
  { key: "email", label: "Contact email", required: true },
  { key: "tag", label: "Tag" },
  { key: "city", label: "City" },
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
    target: null,
  },
  {
    source: "Notes",
    samples: ["Late sign-up", "Needs a referee"],
    target: null,
  },
];

export default function ColumnMapperDemo() {
  const [columns, setColumns] = useState(INITIAL);
  return (
    <ColumnMapper
      className="w-full max-w-xl"
      columns={columns}
      targets={TARGETS}
      onChange={(_source, target, index) =>
        setColumns((cs) =>
          cs.map((c, i) =>
            i === index ? { ...c, target, autoMatched: false } : c,
          ),
        )
      }
      onClearAll={() =>
        setColumns((cs) =>
          cs.map((c) => ({ ...c, target: null, autoMatched: false })),
        )
      }
    />
  );
}
