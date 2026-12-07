"use client";

import { useState } from "react";

import {
  CheckboxTree,
  type TreeNode,
} from "@/registry/bases/radix/components/checkbox-tree";
import { Button } from "@/registry/bases/radix/ui/button";

const NODES: TreeNode[] = [
  {
    id: "north",
    label: "North division",
    children: [
      { id: "n1", label: "Harbor district" },
      { id: "n2", label: "Pine ridge" },
      {
        id: "n3",
        label: "Lakeside",
        disabled: true,
        disabledReason: "In Zone B",
        trailing: (
          <Button type="button" variant="outline" size="xs">
            Move here
          </Button>
        ),
      },
    ],
  },
  {
    id: "south",
    label: "South division",
    children: [
      { id: "s1", label: "Old town" },
      { id: "s2", label: "Riverside" },
    ],
  },
];

export default function CheckboxTreeRegionsDemo() {
  const [value, setValue] = useState<ReadonlySet<string>>(new Set(["s1"]));
  return (
    <div className="w-full max-w-md">
      <CheckboxTree
        nodes={NODES}
        value={value}
        onValueChange={setValue}
        ariaLabel="Delivery regions"
        defaultExpanded="all"
        searchable={false}
        countDisabled
      />
    </div>
  );
}
