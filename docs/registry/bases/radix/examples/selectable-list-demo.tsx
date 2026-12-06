"use client";

import { FileTextIcon } from "lucide-react";
import { useState } from "react";

import { RowStatus } from "@/registry/bases/radix/components/list-row";
import { SelectableList } from "@/registry/bases/radix/components/selectable-list";

type Doc = {
  id: string;
  name: string;
  author: string;
  status: "ready" | "pending";
};

const DOCS: Doc[] = [
  { id: "d1", name: "Launch plan", author: "Ana Silva", status: "ready" },
  { id: "d2", name: "Budget review", author: "Marcus Lee", status: "ready" },
  { id: "d3", name: "Design brief", author: "Priya Nair", status: "pending" },
  { id: "d4", name: "Meeting notes", author: "Jon Berg", status: "ready" },
  {
    id: "d5",
    name: "Release checklist",
    author: "Sofia Ruiz",
    status: "pending",
  },
];

export default function SelectableListDemo() {
  const [activeId, setActiveId] = useState<string | null>("d2");
  const active = DOCS.find((d) => d.id === activeId);

  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <SelectableList
        label="documents"
        items={DOCS}
        getId={(d) => d.id}
        getRow={(d) => ({
          leading: <FileTextIcon className="dext-muted-foreground" />,
          title: d.name,
          subtitle: d.author,
          status: (
            <RowStatus
              tone={d.status === "ready" ? "success" : "warning"}
              label={d.status === "ready" ? "Ready" : "Pending"}
            />
          ),
        })}
        activeId={activeId}
        onActiveChange={setActiveId}
        searchText={(d) => `${d.name} ${d.author}`}
        followFocus
      />
      <div className="rounded-lg border border-edge bg-surface p-4 text-sm">
        {active ? (
          <>
            <p className="font-medium">{active.name}</p>
            <p className="dext-muted-foreground">Author: {active.author}</p>
          </>
        ) : (
          <p className="dext-muted-foreground">Select a document.</p>
        )}
      </div>
    </div>
  );
}
