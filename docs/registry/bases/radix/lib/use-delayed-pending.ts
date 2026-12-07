"use client";

import { useEffect, useRef, useState } from "react";

/** Shows a pending flag only after `delayMs`, then keeps it for at least `minMs`. */
export function useDelayedPending(
  pending: boolean,
  delayMs = 200,
  minMs = 400,
) {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (pending) {
      const t = setTimeout(() => {
        shownAt.current = Date.now();
        setVisible(true);
      }, delayMs);
      return () => clearTimeout(t);
    }
    if (!visible) return;
    const remaining = Math.max(0, minMs - (Date.now() - shownAt.current));
    const t = setTimeout(() => setVisible(false), remaining);
    return () => clearTimeout(t);
  }, [pending, visible, delayMs, minMs]);

  return visible;
}
