"use client";

import { useEffect, useState } from "react";

import { ItemPager } from "@/registry/bases/radix/components/item-pager";

const QUEUE = [
  { team: "Night Owls", game: "Chess" },
  { team: "Red Foxes", game: "Darts" },
  { team: "Blue Herons", game: "Trivia" },
  { team: "Iron Wolves", game: "Chess" },
  { team: "Silver Hawks", game: "Darts" },
  { team: "Sky Divers", game: "Trivia" },
];

export default function ItemPagerDemo() {
  const [index, setIndex] = useState(0);
  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(QUEUE.length - 1, i + 1));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      if (event.key === "[") setIndex((i) => Math.max(0, i - 1));
      if (event.key === "]") setIndex((i) => Math.min(QUEUE.length - 1, i + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const item = QUEUE[index];

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">Review registrations</h3>
        <ItemPager
          index={index}
          total={QUEUE.length}
          label="registration"
          keys={{ prev: "[", next: "]" }}
          onPrev={prev}
          onNext={next}
        />
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="text-base font-semibold">{item?.team}</p>
        <p className="text-sm text-muted-foreground">{item?.game}</p>
      </div>
    </div>
  );
}
