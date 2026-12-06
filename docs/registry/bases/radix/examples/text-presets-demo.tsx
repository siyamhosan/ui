"use client";

import { useState } from "react";

import { TextPresets } from "@/registry/bases/radix/components/text-presets";
import { Textarea } from "@/registry/bases/radix/ui/textarea";

const presets = [
  { id: "thanks", label: "Thanks", text: "Thanks for getting in touch." },
  { id: "follow-up", label: "Follow up", text: "I will follow up tomorrow." },
  {
    id: "closing",
    label: "Closing",
    text: "Let me know if you have questions.",
  },
];

export default function TextPresetsDemo() {
  const [value, setValue] = useState("Thanks for getting in touch.");

  return (
    <div className="grid w-full max-w-md gap-3">
      <TextPresets presets={presets} value={value} onChange={setValue} />
      <Textarea
        aria-label="Reply"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}
