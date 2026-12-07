"use client";

import { BuildingIcon, SproutIcon, ZapIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useState } from "react";

import {
  type Option,
  OptionCardBody,
} from "@/registry/bases/radix/components/option-card";
import { cn } from "@/registry/bases/radix/lib/utils";

const options: Option[] = [
  {
    value: "starter",
    label: "Starter",
    description: "Hobby projects",
    icon: <SproutIcon />,
    meta: "$0",
  },
  {
    value: "pro",
    label: "Pro",
    description: "For small teams",
    icon: <ZapIcon />,
    badge: "Popular",
    meta: "$12",
  },
  {
    value: "business",
    label: "Business",
    description: "SSO and audit logs",
    icon: <BuildingIcon />,
    meta: "$40",
  },
  {
    value: "legacy",
    label: "Legacy",
    description: "No longer offered",
    avatar: true,
    disabled: true,
  },
];

export default function OptionCardDemo() {
  const [value, setValue] = useState("pro");

  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={setValue}
      aria-label="Plan"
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
