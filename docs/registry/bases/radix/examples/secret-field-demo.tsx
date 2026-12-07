"use client";

import { useState } from "react";

import { SecretField } from "@/registry/bases/radix/components/secret-field";

export default function SecretFieldDemo() {
  const [key, setKey] = useState("demo_key_4f9a1c07e2b8d356");
  const [rotating, setRotating] = useState(false);

  const rotate = () => {
    setRotating(true);
    setTimeout(() => {
      setKey("demo_key_91be57c0a3d4f268");
      setRotating(false);
    }, 800);
  };

  return (
    <div className="grid w-full max-w-xl gap-4">
      <SecretField
        label="API key"
        value={key}
        onRotate={rotate}
        rotating={rotating}
        description="Rotating invalidates the old key immediately."
      />
      <SecretField label="Webhook secret" value="whsec_a1b2c3d4e5f6" />
    </div>
  );
}
