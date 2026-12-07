"use client";

import { useState } from "react";

import type { SaveIssue } from "@/registry/bases/radix/components/error-summary";

import { FormLayout } from "@/registry/bases/radix/components/form-layout";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { TextAreaField } from "@/registry/bases/radix/components/textarea-field";

const ROLES = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

export default function FormLayoutDemo() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [message, setMessage] = useState("");
  const [issues, setIssues] = useState<SaveIssue[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setIssues([
        { message: "Enter a valid email address.", fieldId: "invite-email" },
      ]);
      setAttempt((n) => n + 1);
      return;
    }
    setIssues([]);
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setSent(true);
    }, 700);
  };

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge">
      <FormLayout
        header={{
          title: "Invite a member",
          description: "They get an email with a link to join the project.",
          back: { href: "#", label: "Back to members" },
        }}
        onSubmit={submit}
        dirty={!sent && (email !== "" || message !== "")}
        pending={pending}
      >
        <FormLayout.Errors issues={issues} focusKey={attempt} />
        <FormLayout.Section title="Who" number="auto">
          <TextField
            id="invite-email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            error={issues[0]?.message}
          />
          <SelectField
            label="Role"
            searchable={false}
            options={ROLES}
            value={role}
            onChange={setRole}
          />
        </FormLayout.Section>
        <FormLayout.Section
          title="Details"
          description="Shown at the top of the invite email."
          number="auto"
        >
          <TextAreaField
            label="Message"
            optional
            value={message}
            onChange={setMessage}
            maxLength={280}
          />
        </FormLayout.Section>
        {sent ? (
          <FormLayout.Result
            tone="success"
            title="Invite sent"
            message={`${email} will get an email shortly.`}
            primary={{
              label: "Send another",
              onClick: () => {
                setSent(false);
                setEmail("");
                setMessage("");
              },
            }}
          />
        ) : null}
        <FormLayout.Actions
          primary={{ label: "Send invite", pendingLabel: "Sending" }}
          secondary={{ label: "Cancel", href: "#" }}
        />
      </FormLayout>
    </div>
  );
}
