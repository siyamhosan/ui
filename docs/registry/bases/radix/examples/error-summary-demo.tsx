"use client";

import { useId, useState } from "react";

import { ErrorSummary } from "@/registry/bases/radix/components/error-summary";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ErrorSummaryDemo() {
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [attempts, setAttempts] = useState(0);

  const nameError = name.trim() ? null : "Enter a project name";
  const emailError = email.includes("@") ? null : "Enter a valid contact email";
  const issues = [
    ...(nameError ? [{ message: nameError, fieldId: nameId }] : []),
    ...(emailError ? [{ message: emailError, fieldId: emailId }] : []),
  ];
  const tried = attempts > 0;

  return (
    <form
      noValidate
      className="grid w-full max-w-md gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setAttempts((n) => n + 1);
      }}
    >
      {tried ? <ErrorSummary issues={issues} focusKey={attempts} /> : null}
      <TextField
        id={nameId}
        label="Project name"
        value={name}
        onChange={setName}
        error={tried ? nameError : null}
      />
      <TextField
        id={emailId}
        label="Contact email"
        value={email}
        onChange={setEmail}
        error={tried ? emailError : null}
      />
      <div>
        <Button type="submit">Save project</Button>
      </div>
    </form>
  );
}
