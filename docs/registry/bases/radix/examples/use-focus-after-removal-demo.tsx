"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import {
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { Button } from "@/registry/bases/radix/ui/button";

const INITIAL = ["Harbor Foxes", "Iron Owls", "Night Market", "Tide Riders"];

export default function UseFocusAfterRemovalDemo() {
  const [teams, setTeams] = useState(INITIAL);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { announcement, noteRemoval } = useFocusAfterRemoval({
    listRef,
    containerRef,
    count: teams.length,
  });

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="w-full max-w-sm rounded-lg outline-none"
    >
      <ul
        ref={listRef}
        aria-label="Registered teams"
        className={teams.length ? "divide-y rounded-lg border" : undefined}
      >
        {teams.map((name, index) => (
          <li
            key={name}
            data-slot="action-row"
            className="flex items-center justify-between px-3 py-2 text-sm"
          >
            {name}
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove ${name}`}
              onClick={() => {
                setTeams((all) => all.filter((t) => t !== name));
                noteRemoval(index, name);
              }}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      {teams.length === 0 ? (
        <div className="p-4 text-center">
          <p className="mb-2 text-sm text-muted-foreground">No teams left.</p>
          <Button size="sm" variant="outline" onClick={() => setTeams(INITIAL)}>
            Reset
          </Button>
        </div>
      ) : null}
      <RemovalAnnouncer message={announcement} />
    </div>
  );
}
