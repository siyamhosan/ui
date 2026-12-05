"use client";

import { useState } from "react";

import { Calendar } from "@/registry/bases/radix/ui/calendar";

export default function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 3, 14));

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      defaultMonth={date}
      className="rounded-lg border"
    />
  );
}
