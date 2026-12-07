"use client";

import { BellIcon, EyeIcon } from "lucide-react";
import { useState } from "react";

import { SwitchField } from "@/registry/bases/radix/components/switch-field";

export default function SwitchFieldDemo() {
  const [summary, setSummary] = useState(true);
  const [profilePublic, setProfilePublic] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <div className="grid w-full max-w-md gap-4">
      <SwitchField
        label="Send a weekly summary email"
        description="A digest of recent activity every Monday."
        checked={summary}
        onChange={setSummary}
      />
      <SwitchField
        variant="card"
        icon={<BellIcon />}
        label="Notifications"
        description="Push alerts for new messages."
        checked={notifications}
        onChange={setNotifications}
        showState
      />
      <SwitchField
        variant="card"
        icon={<EyeIcon />}
        label="Public profile"
        description="Anyone with the link can see your profile."
        badge="Beta"
        checked={profilePublic}
        onChange={setProfilePublic}
      />
      <SwitchField
        label="Two-factor authentication"
        description="Ask for a code when you sign in."
        checked={twoFactor}
        onChange={setTwoFactor}
        error={
          twoFactor ? undefined : "Required by your organization's policy."
        }
      />
      <SwitchField
        label="Auto-archive old items"
        checked
        onChange={() => {}}
        disabled
      />
    </div>
  );
}
