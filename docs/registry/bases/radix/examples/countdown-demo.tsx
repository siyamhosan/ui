"use client";

import { useEffect, useState } from "react";

import { Countdown } from "@/registry/bases/radix/components/countdown";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export default function CountdownDemo() {
  const [base, setBase] = useState<number | null>(null);
  useEffect(() => setBase(Date.now()), []);
  if (base === null) return null;

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Countdown to={base + 3 * DAY + 4 * HOUR} prefix="Renews in" />
        <Countdown to={base + 20 * DAY} prefix="Ends in" />
        <Countdown to={base + 40 * MIN} showSeconds prefix="Trial ends in" />
        <Countdown to={base - 2 * DAY} />
      </div>
      <p className="text-sm">
        Website redesign is due{" "}
        <Countdown to={base + 5 * DAY} variant="inline" />.
      </p>
      <Countdown
        to={base + 2 * DAY + 5 * HOUR + 30 * MIN}
        variant="block"
        prefix="Launch in"
      />
      <Countdown to={base + 30 * MIN} hideUntil={HOUR} size="sm" />
    </div>
  );
}
