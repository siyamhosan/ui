"use client";

import { useState } from "react";

import { NumberField } from "@/registry/bases/radix/components/number-field";

export default function NumberFieldDemo() {
  const [teams, setTeams] = useState<number | null>(8);
  const [fee, setFee] = useState<number | null>(25);
  const [length, setLength] = useState<number | null>(45);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <NumberField
        label="Teams per group"
        value={teams}
        onChange={setTeams}
        min={2}
        max={16}
        integer
        stepper
      />
      <NumberField
        label="Entry fee"
        value={fee}
        onChange={setFee}
        min={0}
        step={0.5}
        prefix="$"
        clearable
        description="Leave empty for free entry."
      />
      <NumberField
        label="Match length"
        value={length}
        onChange={setLength}
        min={10}
        max={120}
        step={5}
        units="min"
        stepper
      />
    </div>
  );
}
