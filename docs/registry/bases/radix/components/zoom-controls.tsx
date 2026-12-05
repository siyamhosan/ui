"use client";

import { MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  canZoom,
  formatZoom,
  isFitZoom,
  stepZoom,
} from "@/registry/bases/radix/components/zoom-controls-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export function ZoomControls({
  value,
  onChange,
  fit,
  className,
}: {
  /** 1 = 100%. */
  value: number;
  onChange(next: number): void;
  /** Scale at which the content fits; adds a Fit button and becomes one of the zoom steps. */
  fit?: number;
  className?: string;
}) {
  return (
    // A fieldset adds box styling this control does not want.
    <div
      role="group"
      aria-label="Zoom"
      data-slot="zoom-controls"
      className={cn("inline-flex items-center gap-1", className)}
    >
      <IconButton
        aria-label="Zoom out"
        icon={<MinusIcon />}
        variant="outline"
        disabled={!canZoom(value, -1, fit)}
        onClick={() => onChange(stepZoom(value, -1, fit))}
      />
      <Button
        type="button"
        variant="ghost"
        size="xs"
        aria-label={`Zoom ${formatZoom(value)}, reset to 100%`}
        className="w-14 justify-end tabular-nums"
        onClick={() => onChange(1)}
      >
        {formatZoom(value)}
      </Button>
      {/* The button's name overrides its text, so announce changes separately. */}
      <span aria-live="polite" className="sr-only">
        Zoom {formatZoom(value)}
      </span>
      <IconButton
        aria-label="Zoom in"
        icon={<PlusIcon />}
        variant="outline"
        disabled={!canZoom(value, 1, fit)}
        onClick={() => onChange(stepZoom(value, 1, fit))}
      />
      {fit !== undefined ? (
        <IconButton
          tooltip
          aria-label="Fit to screen"
          aria-pressed={isFitZoom(value, fit)}
          icon={<MaximizeIcon />}
          variant="outline"
          onClick={() => onChange(fit)}
        />
      ) : null}
    </div>
  );
}
