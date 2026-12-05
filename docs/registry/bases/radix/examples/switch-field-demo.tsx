"use client";

import { BellIcon, EyeIcon } from "lucide-react";
import { useState } from "react";

import { SwitchField } from "@/registry/bases/radix/components/switch-field";

export default function SwitchFieldDemo() {
  const [reminders, setReminders] = useState(true);
  const [visible, setVisible] = useState(false);
  const [waitlist, setWaitlist] = useState(true);
  const [earlyCheckIn, setEarlyCheckIn] = useState(false);

  return (
    <div className="grid w-full max-w-md gap-4">
      <SwitchField
        label="Send reminders"
        description="Email registered teams a day before the event."
        checked={reminders}
        onChange={setReminders}
      />
      <SwitchField
        variant="card"
        icon={<BellIcon />}
        label="Waitlist"
        description="Let teams join when the event is full."
        checked={waitlist}
        onChange={setWaitlist}
        showState
      />
      <SwitchField
        variant="card"
        icon={<EyeIcon />}
        label="Public schedule"
        description="Anyone with the link can see the bracket."
        badge="Beta"
        checked={visible}
        onChange={setVisible}
      />
      <SwitchField
        label="Early check-in"
        description="Turn this on before the venue opens."
        checked={earlyCheckIn}
        onChange={setEarlyCheckIn}
        error={
          earlyCheckIn
            ? undefined
            : "Early check-in is required for this venue."
        }
      />
      <SwitchField
        label="Archive after the event"
        checked
        onChange={() => {}}
        disabled
      />
    </div>
  );
}
