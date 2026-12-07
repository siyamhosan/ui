"use client";

import { useState } from "react";

import {
  LookupField,
  type LookupKind,
  normalizers,
} from "@/registry/bases/radix/components/lookup-field";
import { Badge } from "@/registry/bases/radix/ui/badge";

type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan: string;
};

const MEMBERS: Member[] = [
  {
    id: "M-1001",
    name: "Maya Chen",
    email: "maya@example.com",
    phone: "5550100101",
    plan: "Team",
  },
  {
    id: "M-1002",
    name: "Lee Okafor",
    email: "lee@example.com",
    phone: "5550100102",
    plan: "Free",
  },
  {
    id: "M-1003",
    name: "Noor Haddad",
    email: "noor@example.com",
    phone: "5550100103",
    plan: "Team",
  },
  {
    id: "M-1004",
    name: "Sam Rivera",
    email: "sam@example.com",
    phone: "5550100104",
    plan: "Business",
  },
  {
    id: "M-1005",
    name: "Priya Nair",
    email: "priya@example.com",
    phone: "5550100105",
    plan: "Free",
  },
];

const KINDS: LookupKind[] = [
  {
    value: "email",
    label: "Email",
    placeholder: "name@example.com",
    normalize: normalizers.email,
  },
  {
    value: "id",
    label: "Member ID",
    placeholder: "M-1001",
    normalize: (q) => q.toUpperCase(),
  },
  {
    value: "phone",
    label: "Phone",
    placeholder: "555 010 0101",
    normalize: normalizers.phone,
    validate: (q) => (/^\d+$/.test(q) ? null : "Phone numbers use digits only"),
  },
];

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

export default function LookupFieldDemo() {
  const [member, setMember] = useState<Member | null>(null);
  const [failing, setFailing] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <LookupField<Member>
        label="Member"
        description="Search by email, ID or phone."
        value={member}
        onValueChange={setMember}
        kinds={KINDS}
        clearable
        getKey={(m) => m.id}
        toIdentity={(m) => ({ name: m.name, secondary: m.email })}
        renderSelected={(m) => (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{m.id}</span>
            <Badge variant="secondary">{m.plan}</Badge>
          </div>
        )}
        search={async (query, kind, signal) => {
          await wait(query.startsWith("m") ? 600 : 200, signal);
          if (failing) throw new Error("Search failed");
          return MEMBERS.filter((m) =>
            m[kind as keyof Member].toLowerCase().includes(query.toLowerCase()),
          );
        }}
      />
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={failing}
          onChange={(e) => setFailing(e.target.checked)}
        />
        Make searches fail
      </label>
    </div>
  );
}
