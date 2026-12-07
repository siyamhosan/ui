"use client";

import { useState } from "react";

import { NumberField } from "@/registry/bases/radix/components/number-field";

export default function NumberFieldDemo() {
  const [pageSize, setPageSize] = useState<number | null>(8);
  const [price, setPrice] = useState<number | null>(25);
  const [duration, setDuration] = useState<number | null>(45);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <NumberField
        label="Items per page"
        value={pageSize}
        onChange={setPageSize}
        min={2}
        max={16}
        integer
        stepper
      />
      <NumberField
        label="Price"
        value={price}
        onChange={setPrice}
        min={0}
        step={0.5}
        prefix="$"
        clearable
        description="Leave empty for no charge."
      />
      <NumberField
        label="Session length"
        value={duration}
        onChange={setDuration}
        min={10}
        max={120}
        step={5}
        units="min"
        stepper
      />
    </div>
  );
}
