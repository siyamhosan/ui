"use client";

import { useState } from "react";

import { ColorField } from "@/registry/bases/radix/components/color-field";

const PRESETS = [
  "#2563eb",
  "#16a34a",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#64748b",
];

export default function ColorFieldDemo() {
  const [color, setColor] = useState("#2563eb");
  const [opacity, setOpacity] = useState(100);
  return (
    <ColorField
      className="w-full max-w-sm"
      label="Brand colour"
      value={color}
      onChange={setColor}
      presets={PRESETS}
      opacity={opacity}
      onOpacityChange={setOpacity}
    />
  );
}
