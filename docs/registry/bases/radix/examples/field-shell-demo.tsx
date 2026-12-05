"use client";

import { LinkIcon, SearchIcon } from "lucide-react";
import { useState } from "react";

import {
  bareControl,
  ClearButton,
  CopyShellButton,
  InputShell,
  KbdHint,
} from "@/registry/bases/radix/components/field-shell";

export default function FieldShellDemo() {
  const [query, setQuery] = useState("roadmap");

  return (
    <div className="grid w-full max-w-sm gap-3">
      <InputShell
        leading={<SearchIcon />}
        trailing={
          query ? (
            <ClearButton onClick={() => setQuery("")} />
          ) : (
            <KbdHint>/</KbdHint>
          )
        }
      >
        <input
          aria-label="Search files"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search files"
          className={bareControl}
        />
      </InputShell>
      <InputShell prefix="https://" suffix=".example.com" state="valid">
        <input
          aria-label="Subdomain"
          defaultValue="acme"
          className={bareControl}
        />
      </InputShell>
      <InputShell
        leading={<LinkIcon />}
        readOnly
        trailing={<CopyShellButton text="https://example.com/invite/k7p2q9" />}
      >
        <input
          aria-label="Invite link"
          readOnly
          value="https://example.com/invite/k7p2q9"
          className={bareControl}
        />
      </InputShell>
      <InputShell invalid>
        <input
          aria-label="Email"
          aria-invalid
          defaultValue="ana@example"
          className={bareControl}
        />
      </InputShell>
    </div>
  );
}
