"use client";

import * as React from "react";

import { Label } from "@/registry/bases/radix/ui/label";
import { Slider } from "@/registry/bases/radix/ui/slider";

export default function SliderDemo() {
  const [capacity, setCapacity] = React.useState([60]);
  const [price, setPrice] = React.useState([20, 80]);

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <Label>Capacity</Label>
          <span className="text-muted-foreground">{capacity[0]} seats</span>
        </div>
        <Slider
          value={capacity}
          onValueChange={setCapacity}
          max={200}
          step={5}
          thumbLabel="Capacity"
        />
      </div>
      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <Label>Price range</Label>
          <span className="text-muted-foreground">
            ${price[0]} to ${price[1]}
          </span>
        </div>
        <Slider
          value={price}
          onValueChange={setPrice}
          thumbLabel={["Minimum price", "Maximum price"]}
        />
      </div>
    </div>
  );
}
