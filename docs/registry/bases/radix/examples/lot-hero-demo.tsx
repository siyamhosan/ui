import { KeyboardIcon } from "lucide-react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LotHero } from "@/registry/bases/radix/components/lot-hero";
import { Button } from "@/registry/bases/radix/ui/button";

export default function LotHeroDemo() {
  return (
    <LotHero
      className="w-full max-w-2xl"
      name="Signed match ball"
      details={["Memorabilia", "Tier A", "Spring Cup"]}
      facts={[
        { label: "Season", value: "2026" },
        { label: "Condition", value: "Mint" },
      ]}
      price="16,500"
      priceNote="Base 5,000 · Next bid 17,000 · Step 500"
      leader={{ name: "Red Wolves", colour: "#2563eb" }}
      countdown={{ label: "0:07", urgent: true }}
      state="bidding"
      aside={
        <IconButton
          aria-label="Keyboard shortcuts"
          icon={<KeyboardIcon />}
          tooltip
        />
      }
      actionGroups={[
        {
          label: "Timer",
          actions: (
            <>
              <Button size="sm" variant="outline">
                Add 10 s
              </Button>
              <Button size="sm" variant="outline">
                Add 30 s
              </Button>
            </>
          ),
        },
        {
          label: "Close the lot",
          actions: (
            <>
              <Button size="sm">Sell now…</Button>
              <Button size="sm" variant="outline">
                Mark unsold…
              </Button>
            </>
          ),
        },
      ]}
    />
  );
}
