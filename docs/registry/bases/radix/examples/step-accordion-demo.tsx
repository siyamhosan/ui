"use client";

import { useState } from "react";

import { StepAccordion } from "@/registry/bases/radix/components/step-accordion";
import { Input } from "@/registry/bases/radix/ui/input";

export default function StepAccordionDemo() {
  const [current, setCurrent] = useState("details");
  const [completed, setCompleted] = useState<string[]>([]);
  const [name, setName] = useState("Spring Open");
  const [venue, setVenue] = useState("Harbor Hall");

  const complete = (id: string) =>
    setCompleted((done) => (done.includes(id) ? done : [...done, id]));

  return (
    <StepAccordion
      className="w-full max-w-lg"
      current={current}
      onCurrentChange={setCurrent}
      completed={completed}
      onNext={(id) => {
        if (id === "details" && !name.trim()) return false;
        complete(id);
      }}
      steps={[
        {
          id: "details",
          title: "Event details",
          summary: name,
          content: (
            <Input
              aria-label="Event name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          ),
        },
        {
          id: "venue",
          title: "Venue",
          summary: venue,
          content: (
            <Input
              aria-label="Venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
          ),
        },
        {
          id: "review",
          title: "Review",
          content: (
            <p className="text-sm text-muted-foreground">
              {name} at {venue}. Finish to create the event.
            </p>
          ),
        },
      ]}
    />
  );
}
