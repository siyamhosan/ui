"use client";

import { useState } from "react";

import { EntityPicker } from "@/registry/bases/radix/components/entity-picker";

const PEOPLE = [
  { value: "p1", label: "Ana Costa" },
  { value: "p2", label: "Ben Okafor" },
  { value: "p3", label: "Chen Wei" },
  { value: "p4", label: "Dara Novak" },
  { value: "p5", label: "Eli Park" },
  { value: "p6", label: "Fay Lund" },
];

const searchPeople = async (query: string) =>
  PEOPLE.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()));

export default function EntityPickerDemo() {
  const [owner, setOwner] = useState<string[]>([]);
  const [reviewers, setReviewers] = useState<string[]>(["p2"]);

  return (
    <div className="grid w-full max-w-md gap-4">
      <EntityPicker
        label="Owner"
        value={owner}
        onValueChange={setOwner}
        search={searchPeople}
        placeholder="Choose a person"
        emptyText={(query) => `No people match "${query}"`}
      />
      <EntityPicker
        label="Reviewers"
        multiple
        value={reviewers}
        onValueChange={setReviewers}
        search={searchPeople}
        initialOptions={PEOPLE.filter((p) => p.value === "p2")}
        placeholder="Add reviewers"
      />
    </div>
  );
}
