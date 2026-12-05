"use client";

import { RefreshCwIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { RowActions } from "@/registry/bases/radix/components/row-actions";

const DOMAINS = ["play.example.test", "cup.example.test"];

export default function RowActionsDemo() {
  const [removed, setRemoved] = useState<string[]>([]);
  const [log, setLog] = useState("");

  return (
    <div className="grid w-full max-w-xl gap-2">
      {DOMAINS.map((domain) => (
        <div
          key={domain}
          className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-edge bg-surface px-3 py-2"
        >
          <span
            className={
              removed.includes(domain)
                ? "text-sm text-muted-foreground line-through"
                : "text-sm font-medium"
            }
          >
            {domain}
          </span>
          {/* Stays mounted with no actions so the dialog can show its result. */}
          <RowActions
            label={`Actions for ${domain}`}
            actions={
              removed.includes(domain)
                ? []
                : [
                    {
                      id: "verify",
                      label: "Verify",
                      icon: RefreshCwIcon,
                      onSelect: () => setLog(`${domain} verified.`),
                    },
                    {
                      id: "primary",
                      label: "Make primary",
                      disabledReason: domain.startsWith("play")
                        ? "Already primary."
                        : undefined,
                      onSelect: () => setLog(`${domain} is now primary.`),
                    },
                    {
                      id: "remove",
                      label: "Remove",
                      icon: Trash2Icon,
                      destructive: true,
                      confirm: {
                        title: `Remove ${domain}?`,
                        description:
                          "Links on this domain stop working immediately.",
                        confirmLabel: "Remove domain",
                      },
                      onSelect: () => {
                        setRemoved((r) => [...r, domain]);
                        return `${domain} removed.`;
                      },
                    },
                  ]
            }
          />
        </div>
      ))}
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {log}
      </p>
    </div>
  );
}
