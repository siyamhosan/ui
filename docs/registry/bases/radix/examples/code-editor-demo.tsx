"use client";

import { useState } from "react";

import { CodeEditor } from "@/registry/bases/radix/components/code-editor";

export default function CodeEditorDemo() {
  const [value, setValue] = useState(
    [
      "// Runs once for each imported row.",
      "export const map = (row: Row) => ({",
      "  name: row.name.trim(),",
      '  company: row.company ?? "Unassigned",',
      "  seats: Number(row.seats) || 0,",
      "});",
      "",
    ].join("\n"),
  );
  return (
    <div className="w-full max-w-xl">
      <CodeEditor
        label="Source"
        htmlName="source"
        value={value}
        onChange={setValue}
        rows={8}
      />
    </div>
  );
}
