"use client";

import { CalendarIcon, MapPinIcon, TrophyIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useState } from "react";

import {
  type Option,
  OptionCardBody,
} from "@/registry/bases/radix/components/option-card";
import { cn } from "@/registry/bases/radix/lib/utils";

const options: Option[] = [
  {
    value: "spring",
    label: "Spring Open",
    description: "Single elimination",
    icon: <TrophyIcon />,
    badge: "Live",
    meta: "12 teams",
  },
  {
    value: "summer",
    label: "Summer Series",
    description: "Round robin, 5 stages",
    icon: <CalendarIcon />,
    meta: "20 teams",
  },
  {
    value: "harbour",
    label: "Harbour Invitational",
    description: "Invite only",
    icon: <MapPinIcon />,
    meta: "8 teams",
  },
  {
    value: "archive",
    label: "Winter Cup 2024",
    description: "Closed for entries",
    avatar: true,
    disabled: true,
  },
];

export default function OptionCardDemo() {
  const [value, setValue] = useState("spring");

  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={setValue}
      aria-label="Event"
      className="grid w-full max-w-md gap-2"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <RadioGroupPrimitive.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            data-checked={checked || undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border border-edge bg-surface p-3 text-left transition-colors outline-none",
              "hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
              checked && "border-primary",
            )}
          >
            <OptionCardBody option={option} checked={checked} />
          </RadioGroupPrimitive.Item>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
