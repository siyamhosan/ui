"use client";

import { useState } from "react";

import { ReasonField } from "@/registry/bases/radix/components/reason-field";
import { ReasonPresets } from "@/registry/bases/radix/components/reason-presets";

const presets = [
  { id: "id", label: "ID card", text: "Identity confirmed with an ID card." },
  { id: "roster", label: "Roster", text: "Name matches the team roster." },
  { id: "age", label: "Age", text: "Age requirement checked." },
];

export default function ReasonPresetsDemo() {
  const [reason, setReason] = useState("Identity confirmed with an ID card.");

  return (
    <div className="grid w-full max-w-md gap-3">
      <ReasonPresets presets={presets} value={reason} onChange={setReason} />
      <ReasonField
        label="Reason for approval"
        value={reason}
        onChange={setReason}
      />
    </div>
  );
}
