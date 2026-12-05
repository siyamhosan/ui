"use client";

import { useEffect, useRef, useState } from "react";

import { LoadMore } from "@/registry/bases/radix/components/load-more";

const TOTAL = 9;

export default function LoadMoreDemo() {
  const [count, setCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const load = () => {
    setLoading(true);
    timer.current = setTimeout(() => {
      setCount((c) => Math.min(TOTAL, c + 3));
      setLoading(false);
    }, 700);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="divide-y rounded-lg border text-sm">
        {Array.from({ length: count }, (_, i) => (
          <li key={`group-${i + 1}`} className="px-3 py-1.5">
            Group {i + 1}
          </li>
        ))}
      </ul>
      <LoadMore
        hasMore={count < TOTAL}
        loading={loading}
        onLoadMore={load}
        label="Show more groups"
      />
      {count >= TOTAL ? (
        <p className="text-xs text-muted-foreground">All groups shown.</p>
      ) : null}
    </div>
  );
}
