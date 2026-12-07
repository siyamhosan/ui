"use client";

import { useState } from "react";

import {
  CheckboxTree,
  type TreeNode,
} from "@/registry/bases/radix/components/checkbox-tree";

const NODES: TreeNode[] = [
  {
    id: "projects",
    label: "Projects",
    children: [
      {
        id: "projects.view",
        label: "View projects",
        description: "See boards and tasks.",
      },
      { id: "projects.edit", label: "Edit projects" },
      { id: "projects.archive", label: "Archive projects" },
    ],
  },
  {
    id: "invoices",
    label: "Invoices",
    children: [
      { id: "invoices.view", label: "View invoices" },
      { id: "invoices.send", label: "Send invoices" },
      {
        id: "invoices.void",
        label: "Void invoices",
        disabled: true,
        disabledReason: "Owners only",
      },
    ],
  },
  {
    id: "members",
    label: "Members",
    children: [
      { id: "members.view", label: "View members" },
      { id: "members.invite", label: "Invite members" },
      { id: "members.remove", label: "Remove members" },
    ],
  },
];

export default function CheckboxTreeDemo() {
  const [value, setValue] = useState<ReadonlySet<string>>(
    new Set(["projects.view", "invoices.view"]),
  );
  return (
    <div className="w-full max-w-md">
      <CheckboxTree
        nodes={NODES}
        value={value}
        onValueChange={setValue}
        ariaLabel="Role permissions"
        defaultExpanded={["projects"]}
        height={360}
      />
    </div>
  );
}
