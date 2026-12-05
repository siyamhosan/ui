"use client";

import { useState } from "react";

import { ScopeSelector } from "@/registry/bases/radix/components/scope-selector";

const PHASES = [
  { value: "groups", label: "Group stage", count: 16 },
  { value: "playoffs", label: "Playoffs", count: 8 },
  { value: "final", label: "Final", count: 2 },
];

const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H"].map((g) => ({
  value: g,
  label: `Group ${g}`,
}));

export default function ScopeSelectorDemo() {
  const [phase, setPhase] = useState("");
  const [group, setGroup] = useState("C");

  return (
    <div className="grid w-full max-w-md gap-6">
      <ScopeSelector
        label="Phase"
        options={PHASES}
        value={phase}
        onChange={setPhase}
        allLabel="All phases"
      />
      <ScopeSelector
        label="Group"
        options={GROUPS}
        value={group}
        onChange={setGroup}
        allLabel="All groups"
      />
    </div>
  );
}
