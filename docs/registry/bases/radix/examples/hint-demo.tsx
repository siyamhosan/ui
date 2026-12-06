import { InfoIcon } from "lucide-react";

import { Hint, TruncatedText } from "@/registry/bases/radix/components/hint";
import { Button } from "@/registry/bases/radix/ui/button";

export default function HintDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Hint content="Sign-ups close on 14 June.">
          <Button variant="outline">Closing soon</Button>
        </Hint>
        <Hint content="Groups of four to six members." side="right">
          <Button variant="ghost" size="icon" aria-label="About this item">
            <InfoIcon />
          </Button>
        </Hint>
      </div>
      <div className="flex flex-col gap-3">
        <TruncatedText className="w-48 rounded-md border px-2 py-1 text-sm">
          Quarterly planning review, section three of the agenda
        </TruncatedText>
        <TruncatedText
          lines={2}
          className="w-48 rounded-md border px-2 py-1 text-sm"
        >
          Check-in opens one hour before the first session and closes ten
          minutes before the scheduled start of each session.
        </TruncatedText>
      </div>
    </div>
  );
}
