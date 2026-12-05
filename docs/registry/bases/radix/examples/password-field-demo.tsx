"use client";

import { useState } from "react";

import { PasswordField } from "@/registry/bases/radix/components/password-field";

export default function PasswordFieldDemo() {
  const [password, setPassword] = useState("orchard-lamp");
  const [confirm, setConfirm] = useState("orchard-lam");

  return (
    <div className="grid w-full max-w-sm gap-4">
      <PasswordField
        label="New password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        showStrength
      />
      <PasswordField
        label="Confirm password"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        matchWith={password}
      />
    </div>
  );
}
