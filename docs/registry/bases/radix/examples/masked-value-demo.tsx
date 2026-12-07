"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { MaskedValue } from "@/registry/bases/radix/components/masked-value";

const KEY = "demo_7Fq2Lx9Rk4Vb8Nw3Hc6Tz1Pa";
const CODES = "4F7K-2QX9-B8MD\n8M3P-6TZ1-W4JR\nH5VB-9RC2-K7NE";

export default function MaskedValueDemo() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="grid gap-1.5">
        <span id="masked-api-key" className="text-sm font-medium">
          API key
        </span>
        <div className="flex items-center gap-2">
          <MaskedValue
            aria-labelledby="masked-api-key"
            value={KEY}
            revealed={revealed}
            className="flex-1"
          />
          <IconButton
            variant="outline"
            aria-label={revealed ? "Hide secrets" : "Show secrets"}
            aria-pressed={revealed}
            icon={revealed ? <EyeOffIcon /> : <EyeIcon />}
            tooltip
            onClick={() => setRevealed((r) => !r)}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <span id="masked-recovery-codes" className="text-sm font-medium">
          Recovery codes
        </span>
        <MaskedValue
          aria-labelledby="masked-recovery-codes"
          value={CODES}
          revealed={revealed}
          multiline
        />
      </div>
    </div>
  );
}
