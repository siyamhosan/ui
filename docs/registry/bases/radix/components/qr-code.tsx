import { useMemo } from "react";

import { qrPath } from "@/registry/bases/radix/components/qr-code-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

// Dark on white in both themes so scanners can read it.
export function QrCode({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const { size, path } = useMemo(() => qrPath(value), [value]);
  return (
    <svg
      data-slot="qr-code"
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn(
        "size-44 rounded-md border border-edge bg-white text-black",
        className,
      )}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
