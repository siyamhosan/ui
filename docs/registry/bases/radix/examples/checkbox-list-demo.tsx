"use client";

import { useState } from "react";

import { CheckboxList } from "@/registry/bases/radix/components/checkbox-list";

export default function CheckboxListDemo() {
  const [value, setValue] = useState(["email"]);
  return (
    <CheckboxList
      className="w-full max-w-sm"
      label="Notifications"
      value={value}
      onChange={setValue}
      items={[
        {
          id: "email",
          label: "Email",
          hint: "Default",
          description: "A summary of activity each day.",
        },
        { id: "sms", label: "SMS" },
        { id: "push", label: "Push" },
        {
          id: "slack",
          label: "Slack",
          disabledReason: "Connect Slack first.",
        },
      ]}
    />
  );
}
