"use client";

import { useState } from "react";

import {
  FlowBracket,
  type FlowBracketNode,
} from "@/registry/bases/radix/components/flow-bracket";

const NODES: FlowBracketNode[] = [
  {
    id: "groups",
    label: "Group stage",
    title: "Group stage",
    subtitle: "Round robin",
    chips: ["16 teams", "4 groups"],
    linkLabel: "Top 2 move on",
  },
  {
    id: "quarters",
    label: "Quarter finals",
    title: "Quarter finals",
    subtitle: "Single elimination",
    chips: ["8 teams", "4 matches"],
    tone: "warn",
    linkLabel: "Winners move on",
  },
  {
    id: "finals",
    label: "Finals",
    title: "Finals",
    chips: ["4 teams", "3 matches"],
    linkLabel: "Stops here",
    linkBroken: true,
  },
  { id: "playoff", label: "Playoff", title: "Playoff", chips: ["Not set up"] },
];

export default function FlowBracketDemo() {
  const [selected, setSelected] = useState("groups");
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  return (
    <div className="w-full max-w-3xl overflow-x-auto">
      <FlowBracket
        label="Phases"
        nodes={NODES}
        selectedId={selected}
        onSelect={setSelected}
        checked={checked}
        onCheckedChange={setChecked}
      />
    </div>
  );
}
