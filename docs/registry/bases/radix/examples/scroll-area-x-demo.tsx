"use client";

import { useState } from "react";

import { ScrollAreaX } from "@/registry/bases/radix/components/scroll-area-x";
import { Button } from "@/registry/bases/radix/ui/button";

const TABS = [
  "Overview",
  "Activity",
  "Members",
  "Projects",
  "Integrations",
  "Billing",
  "Usage",
  "Security",
  "Settings",
];

export default function ScrollAreaXDemo() {
  const [active, setActive] = useState("Overview");

  return (
    <ScrollAreaX className="w-full max-w-sm" activeKey={active} arrows>
      <div className="flex w-max gap-1 px-1 py-1">
        {TABS.map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={tab === active ? "secondary" : "ghost"}
            aria-current={tab === active ? "page" : undefined}
            onClick={() => setActive(tab)}
          >
            {tab}
          </Button>
        ))}
      </div>
    </ScrollAreaX>
  );
}
