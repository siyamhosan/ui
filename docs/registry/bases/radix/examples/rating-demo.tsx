"use client";

import { useState } from "react";

import { Rating } from "@/registry/bases/radix/components/rating";

export default function RatingDemo() {
  const [score, setScore] = useState<number | null>(null);
  const [half, setHalf] = useState<number | null>(3.5);
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Display</span>
        <Rating value={4.6} count={1204} showValue />
        <Rating value={4.3} count={1} size="sm" />
        <Rating value={null} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Input</span>
        <Rating
          value={score}
          onChange={setScore}
          allowClear
          label="Rate this project"
          required
          invalid={score === null}
        />
        {score === null ? (
          <span className="text-xs text-destructive">Choose a rating.</span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Half stars</span>
        <Rating value={half} onChange={setHalf} precision={0.5} showValue />
      </div>
    </div>
  );
}
