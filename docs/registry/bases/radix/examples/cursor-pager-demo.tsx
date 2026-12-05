"use client";

import { useState } from "react";

import { CursorPager } from "@/registry/bases/radix/components/cursor-pager";

const TOTAL = 240;

export default function CursorPagerDemo() {
  const [offset, setOffset] = useState(0);
  const [size, setSize] = useState(25);
  const to = Math.min(offset + size, TOTAL);

  return (
    <CursorPager
      className="w-full max-w-xl"
      label="audit events"
      summary={`Events ${offset + 1}-${to}, newest first`}
      hasNewer={offset > 0}
      hasOlder={to < TOTAL}
      pageSize={size}
      onPageSizeChange={(next) => {
        setSize(next);
        setOffset(0);
      }}
      onNewer={() => setOffset(Math.max(0, offset - size))}
      onOlder={() => setOffset(offset + size)}
    />
  );
}
