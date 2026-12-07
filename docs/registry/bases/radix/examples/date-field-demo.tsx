"use client";

import { useState } from "react";

import {
  DateField,
  DatesField,
} from "@/registry/bases/radix/components/date-field";

export default function DateFieldDemo() {
  const [closes, setCloses] = useState("2026-11-03");
  const [blackout, setBlackout] = useState<string[]>(["2026-11-11"]);

  return (
    <div className="grid w-full max-w-md gap-4">
      <DateField
        label="Registration closes"
        description="Day first also works: 3/11/2026."
        value={closes}
        onChange={setCloses}
        min="2026-11-01"
        max="2026-12-31"
        clearable
      />
      <DatesField
        label="Blackout days (max 4)"
        value={blackout}
        onChange={setBlackout}
        maxCount={4}
        min="2026-11-01"
      />
    </div>
  );
}
