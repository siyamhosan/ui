"use client";

import { useState } from "react";

import { JsonField } from "@/registry/bases/radix/components/json-field";

export default function JsonFieldDemo() {
  const [payload, setPayload] = useState(
    '{"event":"registration.created","team":"Night Owls"',
  );

  return (
    <div className="w-full max-w-md">
      <JsonField
        label="Payload"
        description="Sent to the webhook endpoint."
        value={payload}
        onChange={setPayload}
        rows={6}
      />
    </div>
  );
}
