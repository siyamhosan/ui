"use client";

import { useState } from "react";

import { AuthFormPage } from "@/registry/bases/radix/components/auth-form-page";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

export default function AuthFormPageDemo() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <AuthFormPage
      fullPage={false}
      brand={{ name: "Workspace", tagline: "Sign in to continue" }}
      title="Sign in"
      description="Use your work email."
      pending={pending}
      footer={<a href="#">Forgot your password?</a>}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setPending(true);
          window.setTimeout(() => setPending(false), 800);
        }}
      >
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
        />
        <Button type="submit">Sign in</Button>
      </form>
    </AuthFormPage>
  );
}
