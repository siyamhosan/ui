"use client";

import { useEffect, useRef } from "react";

import { LoadingButton } from "@/registry/bases/radix/components/loading-button";

export function LoadMore({
  hasMore,
  loading,
  onLoadMore,
  label,
  auto = false,
  className,
}: {
  hasMore: boolean;
  loading: boolean;
  onLoadMore(): void;
  label: string;
  /** Load when the button scrolls into view, too. */
  auto?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const latest = useRef(onLoadMore);
  useEffect(() => {
    latest.current = onLoadMore;
  });
  useEffect(() => {
    const el = ref.current;
    // Re-observed after each page: a button still in view loads the next one.
    if (
      !auto ||
      !hasMore ||
      loading ||
      !el ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) latest.current();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [auto, hasMore, loading]);
  if (!hasMore) return null;
  return (
    <LoadingButton
      ref={ref}
      data-slot="load-more"
      variant="outline"
      size="sm"
      className={className ?? "self-start"}
      loading={loading}
      loadingText="Loading…"
      onClick={onLoadMore}
    >
      {label}
    </LoadingButton>
  );
}
