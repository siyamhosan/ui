"use client";

import { useState } from "react";

import { CodeEditorField } from "@/registry/bases/radix/components/code-editor-field";

export default function CodeEditorFieldDemo() {
  const [value, setValue] = useState(
    "export const map = (row: Row) => ({\n  name: row.name.trim(),\n});\n",
  );
  return (
    <div className="w-full max-w-xl">
      <CodeEditorField
        label="Mapper source"
        description="TypeScript, runs once per row."
        language="ts"
        value={value}
        onChange={setValue}
        rows={8}
        expandable
      />
    </div>
  );
}
