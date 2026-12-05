"use client";

import { useState } from "react";

import type { StatusKind } from "@/registry/bases/radix/components/status-page-logic";

import { StatusPage } from "@/registry/bases/radix/components/status-page";
import { Button } from "@/registry/bases/radix/ui/button";

const KINDS: { kind: StatusKind; label: string }[] = [
  { kind: "not-found", label: "Not found" },
  { kind: "error", label: "Error" },
  { kind: "forbidden", label: "No access" },
  { kind: "offline", label: "Offline" },
  { kind: "expired", label: "Expired" },
];

export default function StatusPageDemo() {
  const [kind, setKind] = useState<StatusKind>("not-found");

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-1">
        {KINDS.map((k) => (
          <Button
            key={k.kind}
            size="sm"
            variant={k.kind === kind ? "default" : "outline"}
            aria-pressed={k.kind === kind}
            onClick={() => setKind(k.kind)}
          >
            {k.label}
          </Button>
        ))}
      </div>
      <StatusPage
        kind={kind}
        fullPage={false}
        size="sm"
        reference={kind === "error" ? "req_8f3a21c9" : undefined}
        homeHref="#"
        signInHref="#"
        onRetry={() => {}}
        suggestions={
          kind === "not-found"
            ? [
                { label: "Events", href: "#events" },
                { label: "Teams", href: "#teams" },
              ]
            : undefined
        }
      />
    </div>
  );
}
