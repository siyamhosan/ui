"use client";

import { useState } from "react";

import { SwitchGridField } from "@/registry/bases/radix/components/switch-grid-field";

const CHANNELS = [
  { value: "email", label: "Email", description: "Confirmations and receipts" },
  { value: "sms", label: "SMS", description: "Day-of reminders" },
  { value: "push", label: "Push", description: "Schedule changes" },
  { value: "slack", label: "Slack", description: "Team channel updates" },
  { value: "print", label: "Printed copy", disabled: true },
];

export default function SwitchGridFieldDemo() {
  const [value, setValue] = useState(["email", "push"]);

  return (
    <SwitchGridField
      className="w-full max-w-xl"
      label="Notification channels"
      description="Where people hear about changes."
      items={CHANNELS}
      value={value}
      onChange={setValue}
    />
  );
}
