"use client";

import { useState } from "react";

import {
  isEmail,
  isInteger,
  TagInput,
} from "@/registry/bases/radix/components/tag-input";

export default function TagInputDemo() {
  const [emails, setEmails] = useState(["maya@example.com", "dev@example"]);
  const [sizes, setSizes] = useState(["Small", "Medium"]);
  const [presets, setPresets] = useState(["10", "50"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <TagInput
        label="Invite teammates"
        description="Paste a list, or type and press Enter or comma."
        placeholder="name@example.com"
        value={emails}
        onChange={setEmails}
        validate={isEmail}
        normalize={(s) => s.trim().toLowerCase()}
        max={25}
      />
      <TagInput
        label="Option values"
        description="Double-click or press F2 on a chip to edit it."
        value={sizes}
        onChange={setSizes}
        editable
        placeholder="Add a value"
      />
      <TagInput
        label="Quantity presets"
        value={presets}
        onChange={setPresets}
        validate={isInteger({ min: 1, max: 1000 })}
        allowInvalid={false}
        placeholder="1 to 1000"
      />
      <TagInput
        label="Locked labels"
        value={["alpha", "beta"]}
        onChange={() => {}}
        readOnly
      />
    </div>
  );
}
