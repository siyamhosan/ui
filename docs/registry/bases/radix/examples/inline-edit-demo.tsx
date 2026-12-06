"use client";

import { useState } from "react";

import { InlineEdit } from "@/registry/bases/radix/components/inline-edit";

export default function InlineEditDemo() {
  const [name, setName] = useState("Spring Launch");
  const [tag, setTag] = useState("");

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <InlineEdit
        label="Project name"
        value={name}
        validate={(v) => (v.length < 3 ? "Use at least 3 characters." : null)}
        onSave={async (v) => {
          await new Promise((r) => setTimeout(r, 600));
          setName(v);
        }}
      />
      <InlineEdit
        label="Short tag"
        placeholder="Add a tag"
        value={tag}
        maxLength={8}
        onSave={setTag}
      />
      <InlineEdit
        label="Locked name"
        value="Archived project"
        disabled
        onSave={() => {}}
      />
    </div>
  );
}
