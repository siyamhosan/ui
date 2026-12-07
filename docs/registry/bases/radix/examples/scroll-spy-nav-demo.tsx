"use client";

import { useRef } from "react";

import { ScrollSpyNav } from "@/registry/bases/radix/components/scroll-spy-nav";

const SECTIONS = [
  { id: "demo-profile", label: "Profile" },
  { id: "demo-notifications", label: "Notifications" },
  { id: "demo-billing", label: "Billing", status: "error" as const },
  { id: "demo-members", label: "Members" },
  { id: "demo-integrations", label: "Integrations" },
  { id: "demo-danger", label: "Danger zone" },
];

export default function ScrollSpyNavDemo() {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div className="w-full max-w-2xl">
      <div
        ref={root}
        className="relative h-[420px] overflow-y-auto rounded-lg border border-edge px-4 pb-4"
      >
        <ScrollSpyNav
          items={SECTIONS}
          scrollRoot={root}
          offset={0}
          updateHash={false}
          className="-mx-4 bg-background px-4"
        />
        <div className="grid gap-4 pt-4">
          {SECTIONS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="h-64 rounded-lg border border-edge bg-surface p-4 outline-none"
            >
              <h3 className="font-medium">{s.label}</h3>
              <p className="text-sm text-muted-foreground">
                Settings for {s.label.toLowerCase()} go here.
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
