"use client";

import { useState } from "react";

import { FormField } from "@/registry/bases/radix/components/form-field";
import { Input } from "@/registry/bases/radix/ui/input";

export default function FormFieldDemo() {
  const [notes, setNotes] = useState("");

  return (
    <div className="grid w-full max-w-md gap-4">
      <FormField
        label="Team name"
        description="Shown on the bracket and in emails."
        help="Up to 40 characters."
      >
        {({ labelId: _labelId, ...control }) => (
          <Input {...control} maxLength={40} placeholder="Night Owls" />
        )}
      </FormField>
      <FormField
        label="Contact email"
        error="Enter a valid email address."
        required
      >
        {({ labelId: _labelId, ...control }) => (
          <Input {...control} type="email" defaultValue="captain@" />
        )}
      </FormField>
      <FormField label="Notes" optional hint={`${notes.length} / 120`}>
        {({ labelId: _labelId, ...control }) => (
          <Input
            {...control}
            maxLength={120}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        )}
      </FormField>
    </div>
  );
}
