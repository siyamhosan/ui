"use client";

import { PauseIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  VerificationStatusPanel,
  type VerifyState,
} from "@/registry/bases/radix/components/verification-status-panel";

const RECORDS = [
  { type: "CNAME", name: "tickets", value: "edge.example.net" },
  { type: "TXT", name: "_verify.tickets", value: "verify=7f3a9c21d84b" },
];

const RECORD_STATES: Record<VerifyState, (VerifyState | undefined)[]> = {
  pending: [undefined, undefined],
  propagating: ["verified", "propagating"],
  verified: ["verified", "verified"],
  failed: ["failed", "failed"],
  disabled: [undefined, undefined],
};

export default function VerificationStatusPanelDemo() {
  const [state, setState] = useState<VerifyState>("pending");
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  return (
    <VerificationStatusPanel
      className="w-full max-w-2xl"
      host="tickets.harborevents.example"
      state={state}
      records={RECORDS.map((record, i) => ({
        ...record,
        state: RECORD_STATES[state][i],
      }))}
      lastCheckedAt={checkedAt}
      checking={checking}
      onCheck={() => {
        setChecking(true);
        setTimeout(() => {
          setChecking(false);
          setCheckedAt(new Date().toISOString());
          setState((s) => (s === "pending" ? "propagating" : "verified"));
        }, 900);
      }}
      actions={[
        {
          id: "disable",
          label: "Disable",
          icon: PauseIcon,
          onSelect: () => {},
        },
        {
          id: "remove",
          label: "Remove domain",
          icon: Trash2Icon,
          destructive: true,
          onSelect: () => {},
        },
      ]}
    />
  );
}
