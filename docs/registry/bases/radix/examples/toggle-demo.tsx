import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";

import { Toggle } from "@/registry/bases/radix/ui/toggle";

export default function ToggleDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Toggle aria-label="Bold" defaultPressed>
          <BoldIcon />
        </Toggle>
        <Toggle aria-label="Italic">
          <ItalicIcon />
        </Toggle>
        <Toggle aria-label="Underline" disabled>
          <UnderlineIcon />
        </Toggle>
      </div>
      <div className="flex items-center gap-2">
        <Toggle variant="outline" size="sm" aria-label="Bold">
          <BoldIcon />
        </Toggle>
        <Toggle variant="outline">
          <ItalicIcon />
          Italic
        </Toggle>
        <Toggle variant="outline" size="lg" aria-label="Underline">
          <UnderlineIcon />
        </Toggle>
      </div>
    </div>
  );
}
