"use client";

import { useState } from "react";

import { ReasonField } from "@/registry/bases/radix/components/reason-field";

export default function ReasonFieldDemo() {
  const [reason, setReason] = useState("");

  return (
    <div className="w-full max-w-md">
      <ReasonField
        label="Reason for disqualification"
        description="Saved with the audit log."
        placeholder="What happened?"
        minLength={20}
        value={reason}
        onChange={setReason}
      />
    </div>
  );
}
