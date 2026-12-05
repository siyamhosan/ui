"use client";

import { useState } from "react";

import { CheckboxList } from "@/registry/bases/radix/components/checkbox-list";

export default function CheckboxListDemo() {
  const [value, setValue] = useState(["spring"]);
  return (
    <CheckboxList
      className="w-full max-w-sm"
      label="Events"
      value={value}
      onChange={setValue}
      items={[
        {
          id: "spring",
          label: "Spring Cup",
          hint: "Live",
          description: "Group stage, 16 teams.",
        },
        { id: "summer", label: "Summer Open", hint: "Draft" },
        { id: "autumn", label: "Autumn League", hint: "Archived" },
        {
          id: "winter",
          label: "Winter Classic",
          disabledReason: "Owned by another workspace.",
        },
      ]}
    />
  );
}
