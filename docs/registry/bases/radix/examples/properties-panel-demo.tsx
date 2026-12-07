"use client";

import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react";
import { useState } from "react";

import {
  IconChoice,
  PropertiesPanel,
  PropertyRow,
  PropertySection,
} from "@/registry/bases/radix/components/properties-panel";
import { Input } from "@/registry/bases/radix/ui/input";

export default function PropertiesPanelDemo() {
  const [align, setAlign] = useState<"left" | "center" | "right">("left");

  return (
    <PropertiesPanel className="w-full max-w-xs rounded-lg border border-edge bg-surface">
      <PropertySection title="Layout">
        <PropertyRow label="Width" htmlFor="props-width">
          <Input id="props-width" defaultValue="320" />
        </PropertyRow>
        <PropertyRow label="Height" htmlFor="props-height">
          <Input id="props-height" defaultValue="180" />
        </PropertyRow>
        <PropertyRow label="Align">
          <IconChoice
            label="Alignment"
            value={align}
            onChange={setAlign}
            options={[
              { value: "left", label: "Left", icon: <AlignLeftIcon /> },
              { value: "center", label: "Centre", icon: <AlignCenterIcon /> },
              { value: "right", label: "Right", icon: <AlignRightIcon /> },
            ]}
          />
        </PropertyRow>
      </PropertySection>
      <PropertySection title="Text" defaultOpen={false}>
        <PropertyRow label="Content" htmlFor="props-content">
          <Input id="props-content" defaultValue="Spring Open" />
        </PropertyRow>
      </PropertySection>
    </PropertiesPanel>
  );
}
