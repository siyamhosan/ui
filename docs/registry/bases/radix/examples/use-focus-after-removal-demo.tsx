"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import {
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { Button } from "@/registry/bases/radix/ui/button";

const INITIAL = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Edsger Dijkstra",
];

export default function UseFocusAfterRemovalDemo() {
  const [members, setMembers] = useState(INITIAL);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { announcement, noteRemoval } = useFocusAfterRemoval({
    listRef,
    containerRef,
    count: members.length,
  });

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="w-full max-w-sm rounded-lg outline-none"
    >
      <ul
        ref={listRef}
        aria-label="Project members"
        className={members.length ? "divide-y rounded-lg border" : undefined}
      >
        {members.map((name, index) => (
          <li
            key={name}
            data-slot="row"
            className="flex items-center justify-between px-3 py-2 text-sm"
          >
            {name}
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove ${name}`}
              onClick={() => {
                setMembers((all) => all.filter((m) => m !== name));
                noteRemoval(index, name);
              }}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      {members.length === 0 ? (
        <div className="p-4 text-center">
          <p className="mb-2 text-sm text-muted-foreground">No members left.</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMembers(INITIAL)}
          >
            Reset
          </Button>
        </div>
      ) : null}
      <RemovalAnnouncer message={announcement} />
    </div>
  );
}
