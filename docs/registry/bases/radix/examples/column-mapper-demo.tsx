"use client";

import { useState } from "react";

import {
  ColumnMapper,
  type MapColumn,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper";

const TARGETS: MapTarget[] = [
  { key: "name", label: "Full name", required: true },
  { key: "email", label: "Contact email", required: true },
  { key: "company", label: "Company" },
  { key: "city", label: "City" },
];

const INITIAL: MapColumn[] = [
  {
    source: "Name",
    samples: ["Ada Lovelace", "Alan Turing"],
    autoMatched: true,
    target: "name",
  },
  {
    source: "Email",
    samples: ["ada@example.com", "alan@example.com"],
    target: null,
  },
  {
    source: "Notes",
    samples: ["Met at the conference", "Follow up in May"],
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
