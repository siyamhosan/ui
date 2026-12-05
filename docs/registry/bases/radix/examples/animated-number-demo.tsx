"use client";

import { useState } from "react";

import {
  AnimatedNumber,
  AnimatedPercent,
} from "@/registry/bases/radix/components/animated-number";
import { Button } from "@/registry/bases/radix/ui/button";

export default function AnimatedNumberDemo() {
  const [visits, setVisits] = useState(128);
  const [submitted, setSubmitted] = useState(41);

  return (
    <div className="grid gap-4">
      <p className="flex items-baseline gap-3">
        <AnimatedNumber value={visits} className="text-3xl font-semibold" />
        <span className="text-sm text-muted-foreground">visits</span>
        <AnimatedPercent
          share={submitted / Math.max(1, visits)}
          suffix="% submitted"
          className="text-sm"
        />
      </p>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setVisits((v) => v + 7);
            setSubmitted((n) => n + 3);
          }}
        >
          More visits
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setVisits((v) => Math.max(10, v - 9));
            setSubmitted((n) => Math.max(2, n - 4));
          }}
        >
          Fewer visits
        </Button>
      </div>
    </div>
  );
}
