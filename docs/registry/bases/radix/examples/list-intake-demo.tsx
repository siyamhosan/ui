"use client";

import { useState } from "react";

import { ListIntake } from "@/registry/bases/radix/components/list-intake";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ListIntakeDemo() {
  const [text, setText] = useState(
    "maya@example.com\nlee@example.com\nmaya@example.com\njane@\nnoor@example.com",
  );
  const [added, setAdded] = useState<string[] | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="w-full max-w-2xl">
      <ListIntake
        label="Invite by email"
        description="Paste one address per line, or upload a .txt or .csv file."
        value={text}
        onValueChange={setText}
        validate={(v) => (EMAIL.test(v) ? null : "Not an email address")}
        noun={{ one: "email", many: "emails" }}
        max={500}
        maxBytes={200_000}
        pending={pending}
        onConfirm={async (values) => {
          setPending(true);
          await new Promise((r) => setTimeout(r, 600));
          setPending(false);
          setAdded(values);
          setText("");
        }}
      />
      {added ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Invited {added.length} {added.length === 1 ? "person" : "people"}.
        </p>
      ) : null}
    </div>
  );
}
