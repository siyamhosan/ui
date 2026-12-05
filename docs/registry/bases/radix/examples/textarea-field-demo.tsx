"use client";

import { useState } from "react";

import { TextAreaField } from "@/registry/bases/radix/components/textarea-field";

export default function TextAreaFieldDemo() {
  const [description, setDescription] = useState(
    "A one-day open for local teams. Doors open at 9 AM.",
  );
  const [notes, setNotes] = useState("");

  return (
    <div className="grid w-full max-w-md gap-4">
      <TextAreaField
        label="Description"
        description="Shown on the event page."
        maxLength={120}
        value={description}
        onChange={setDescription}
        onSubmitShortcut={() => {}}
        rows={3}
      />
      <TextAreaField
        label="Internal notes"
        optional
        autoGrow
        maxRows={6}
        rows={2}
        placeholder="Anything the next shift should know."
        value={notes}
        onChange={setNotes}
      />
    </div>
  );
}
