"use client";

import { useState } from "react";

import { CredentialField } from "@/registry/bases/radix/components/credential-field";

export default function CredentialFieldDemo() {
  const [log, setLog] = useState<string[]>([]);

  return (
    <div className="grid w-full max-w-md gap-4">
      <CredentialField label="API key" value="demo_key_7f3a91c2" />
      <div className="grid gap-2">
        <CredentialField
          label="Recipient address (audited)"
          onReveal={async () => {
            await new Promise((resolve) => setTimeout(resolve, 400));
            setLog((entries) => [...entries, "Revealed recipient address"]);
            return "billing@example.com";
          }}
        />
        <p className="text-xs text-muted-foreground">
          {log.length ? log.join(" | ") : "No audit entries yet."}
        </p>
      </div>
    </div>
  );
}
