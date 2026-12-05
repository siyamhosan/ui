"use client";

import { useState } from "react";

import { OneTimeSecret } from "@/registry/bases/radix/components/one-time-secret";
import { Button } from "@/registry/bases/radix/ui/button";

export default function OneTimeSecretDemo() {
  const [open, setOpen] = useState(true);

  if (!open)
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        Create a new key
      </Button>
    );

  return (
    <OneTimeSecret
      className="w-full max-w-md"
      title="API key"
      value="key_7f3c9a2e5b8d1f4a6c0e9b2d4d9c"
      requireAck
      onDismiss={() => setOpen(false)}
    />
  );
}
