"use client";

import { useState } from "react";

import { WizardLayout } from "@/registry/bases/radix/components/wizard-layout";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/registry/bases/radix/ui/radio-group";

const PEOPLE = ["Ada Quinn", "Bo Marsh", "Cleo Park", "Dev Rao"];

export default function WizardLayoutInviteDemo() {
  const [current, setCurrent] = useState("role");
  const [role, setRole] = useState("viewer");
  const [picked, setPicked] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const steps = [
    { id: "role", label: "Role", summary: role },
    {
      id: "members",
      label: "Members",
      summary: picked.length ? `${picked.length} picked` : undefined,
      validate: () => (picked.length ? null : "Pick at least one member."),
    },
    { id: "confirm", label: "Confirm" },
  ];

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge bg-background">
      <WizardLayout
        steps={steps}
        current={current}
        onStepChange={setCurrent}
        onFinish={() => setDone(true)}
        header={{ title: "Invite members" }}
        state={done ? { kind: "success" } : undefined}
        finishLabel="Send invites"
        bottomBar="inline"
      >
        {current === "role" ? (
          <RadioGroup value={role} onValueChange={setRole} aria-label="Role">
            {["viewer", "editor", "admin"].map((r) => (
              <Label
                key={r}
                htmlFor={`role-${r}`}
                className="font-normal capitalize"
              >
                <RadioGroupItem id={`role-${r}`} value={r} />
                {r}
              </Label>
            ))}
          </RadioGroup>
        ) : null}
        {current === "members" ? (
          <ul className="grid gap-2">
            {PEOPLE.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Checkbox
                  id={p}
                  checked={picked.includes(p)}
                  onCheckedChange={(on) =>
                    setPicked((all) =>
                      on ? [...all, p] : all.filter((x) => x !== p),
                    )
                  }
                />
                <Label htmlFor={p} className="font-normal">
                  {p}
                </Label>
              </li>
            ))}
          </ul>
        ) : null}
        {current === "confirm" ? (
          <p className="text-sm">
            Invite {picked.join(", ")} as {role}.
          </p>
        ) : null}
        <WizardLayout.Success>
          <h2 className="text-lg font-semibold">Invites sent</h2>
        </WizardLayout.Success>
      </WizardLayout>
    </div>
  );
}
